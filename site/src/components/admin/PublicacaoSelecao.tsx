'use client'

import {
  ConfirmationModal,
  toast,
  useConfig,
  useListQuery,
  useLocale,
  useModal,
  useRouteCache,
  useSelection,
  useTranslation,
} from '@payloadcms/ui'
import { useRouter } from 'next/navigation'
import { mergeListSearchAndWhere } from 'payload/shared'
import type { Where } from 'payload'
import React, { useCallback, useState } from 'react'

import { consultaWhere, frasePublicacao, type Acao, type RegistoSelecionado } from '@/lib/publicacao-selecao'

/**
 * "Publicar" e "Despublicar" das listas (BarraLista.tsx), em vez dos do Payload,
 * que diziam "todos os Equipa na seleção" mesmo com um só registo. A janela de
 * confirmação diz que registos são, pelo nome: "Despublicar / tornar invisível
 * o registo «Ana Ferreira»?". Só mexe nos registos selecionados.
 */
export function AcaoPublicacao({ slug, acao }: { slug: string; acao: Acao }) {
  const { count, selectAll, selectedIDs, toggleAll } = useSelection()
  const { config, getEntityConfig } = useConfig()
  const { query } = useListQuery()
  const { code: locale } = useLocale()
  const { i18n } = useTranslation()
  const { openModal } = useModal()
  const { clearRouteCache } = useRouteCache()
  const router = useRouter()
  const [registos, setRegistos] = useState<RegistoSelecionado[] | null>(null)

  const colecao = getEntityConfig({ collectionSlug: slug })
  const campoTitulo = colecao?.admin?.useAsTitle ?? 'id'
  const api = `${config.serverURL}${config.routes.api}`
  const modalSlug = `wsb-${acao}-${slug}`
  const publicar = acao === 'publicar'
  // Publicar lê a versão mais recente (rascunho incluído); despublicar, a publicada.
  const rascunho = publicar ? '&draft=true' : ''

  /** Os registos selecionados (ou todos os da pesquisa, com "Selecione tudo"). */
  const filtro = useCallback((): Where => {
    if (selectAll !== 'allAvailable') return { id: { in: selectedIDs } }
    return mergeListSearchAndWhere({ collectionConfig: colecao, search: query?.search ?? '', where: query?.where as Where | undefined })
  }, [colecao, query?.search, query?.where, selectAll, selectedIDs])

  const abrir = async () => {
    setRegistos(null)
    openModal(modalSlug)
    try {
      const r = await fetch(
        `${api}/${slug}?${consultaWhere(filtro())}&depth=0&pagination=false&locale=${locale}&select[${campoTitulo}]=true&select[_status]=true${rascunho}`,
        { credentials: 'include' },
      )
      const j = (await r.json()) as { docs?: Record<string, unknown>[] }
      setRegistos(
        (j.docs ?? []).map((d) => ({
          id: d.id as number | string,
          nome: String(d[campoTitulo] ?? d.id),
          estado: d._status === 'published' ? 'publicado' : 'rascunho',
        })),
      )
    } catch {
      setRegistos([])
    }
  }

  const alvo = (registos ?? []).filter((r) => (publicar ? r.estado !== 'publicado' : r.estado === 'publicado'))

  const confirmar = async () => {
    if (alvo.length === 0) return
    const r = await fetch(`${api}/${slug}?${consultaWhere({ id: { in: alvo.map((a) => a.id) } })}&locale=${locale}${rascunho}`, {
      method: 'PATCH',
      credentials: 'include',
      headers: { 'Accept-Language': i18n.language, 'Content-Type': 'application/json' },
      body: JSON.stringify({ _status: publicar ? 'published' : 'draft' }),
    })
    const j = (await r.json().catch(() => ({}))) as { docs?: { id: number | string }[]; errors?: { message: string }[]; message?: string }
    const feitos = j.docs?.length ?? 0
    if (feitos > 0) {
      const nomes = alvo.filter((a) => j.docs?.some((d) => String(d.id) === String(a.id))).map((a) => `«${a.nome}»`)
      toast.success(
        nomes.length === 1
          ? `${nomes[0]} ${publicar ? 'publicado: já aparece no site.' : 'despublicado: já não aparece no site.'}`
          : `${nomes.length} registos ${publicar ? 'publicados' : 'despublicados'}.`,
      )
      clearRouteCache()
      router.refresh()
      toggleAll()
    }
    if (j.errors?.length) toast.error(j.errors.map((e) => e.message).join('\n'))
    else if (feitos === 0) toast.error(j.message ?? 'Não foi possível concluir a operação.')
  }

  if (!colecao?.versions?.drafts || count === 0) return null
  const rotulo = publicar ? 'Publicar' : 'Despublicar'
  const frase = registos ? frasePublicacao(acao, registos) : null

  return (
    <>
      <button type="button" className="list-selection__button" onClick={() => void abrir()}>
        {rotulo}
      </button>
      <ConfirmationModal
        modalSlug={modalSlug}
        heading={publicar ? 'Confirmar publicação' : 'Confirmar despublicação'}
        cancelLabel="Cancelar"
        confirmLabel={alvo.length > 0 ? rotulo : 'Fechar'}
        confirmingLabel={publicar ? 'A publicar…' : 'A despublicar…'}
        onConfirm={confirmar}
        body={
          !frase ? (
            <p>A carregar os registos selecionados…</p>
          ) : (
            <div className="wsb-publicacao-corpo">
              <p>{frase.pergunta}</p>
              {frase.lista.length > 0 && (
                <ul>
                  {frase.lista.map((n) => (
                    <li key={n}>{n}</li>
                  ))}
                </ul>
              )}
              {frase.nota && <p className="wsb-publicacao-nota">{frase.nota}</p>}
            </div>
          )
        }
      />
    </>
  )
}
