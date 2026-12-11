'use client'

import { toast, useAuth, useConfig, useDocumentInfo, useFormModified, useLocale, useServerFunctions } from '@payloadcms/ui'
import React, { useCallback, useEffect, useState } from 'react'

import { type CampoInfo, type EstadoTraducao as Estado, estadoTraducao } from '@/lib/estado-traducao'

const NOMES: Record<string, string> = { en: 'Inglês', fr: 'Francês', es: 'Espanhol', zh: 'Chinês' }
const MAX_EM_FALTA = 6
const COM_REVISAO = new Set(['en', 'fr', 'es'])

type Pessoa = { nome?: string; email?: string } | number | string | null | undefined
type Registo = {
  estado: 'automatica' | 'revista' | 'aprovada'
  traduzidoPor?: Pessoa
  traduzidoEm?: string
  revistoPor?: Pessoa
  revistoEm?: string
  aprovadoPor?: Pessoa
  aprovadoEm?: string
}
const quem = (p: Pessoa) => (p && typeof p === 'object' ? p.nome || p.email || 'alguém' : 'alguém')
const quando = (d?: string) => (d ? new Date(d).toLocaleDateString('pt-PT', { day: 'numeric', month: 'long', year: 'numeric' }) : '')

function textoEstado(r: Registo | null): string {
  if (!r) return 'Sem tradução automática. Uma alteração de um Assistente ou Advogado fica à espera do OK do Sócio.'
  if (r.estado === 'automatica') return `Tradução automática (${quem(r.traduzidoPor)}, ${quando(r.traduzidoEm)}), por rever. O site mostra esta ficha em português até ao OK do Sócio.`
  if (r.estado === 'revista') return `Revista por ${quem(r.revistoPor)} (${quando(r.revistoEm)}), à espera do OK do Sócio. Até lá, o site mostra-a em português.`
  return `Aprovada por ${quem(r.aprovadoPor)} (${quando(r.aprovadoEm)}): aparece no site.`
}

/**
 * Topo do formulário quando se edita outra língua que não o português
 * (seletor de língua no topo do back-office). Mostra quantos textos desta ficha
 * já estão traduzidos e quais faltam, avisa se a língua ainda não aparece no
 * site e permite copiar o conteúdo português como ponto de partida.
 *
 * Campos vazios numa língua mostram no site o conteúdo em português.
 */
export function EstadoTraducao() {
  // Logo depois de entrar (ou numa ficha nova) a língua pode ainda não estar definida: sem ela, o painel não aparece.
  const code = useLocale()?.code ?? ''
  const { id, collectionSlug, globalSlug } = useDocumentInfo()
  const { config } = useConfig()
  const modificado = useFormModified()
  const { copyDataFromLocale } = useServerFunctions()
  // A ficha lida com locale=all e os campos: o estado calcula-se com o registo da revisão já conhecido.
  const [lida, setLida] = useState<{ campos: CampoInfo[]; doc: unknown } | null>(null)
  const [ativa, setAtiva] = useState<boolean | null>(null)
  const [aCopiar, setACopiar] = useState(false)
  const { user } = useAuth()
  const perfil = (user as { perfil?: string } | null)?.perfil
  const socio = perfil === 'socio' || perfil === 'admin'
  const podeRever = socio || perfil === 'assistente' || perfil === 'advogado'
  const [registo, setRegisto] = useState<Registo | null>(null)
  const [tradutor, setTradutor] = useState<boolean>(false)
  const [aTrabalhar, setATrabalhar] = useState<string | null>(null)

  const api = `${config.serverURL}${config.routes.api}`
  const fora = Boolean(code) && code !== 'pt'
  const existe = Boolean(globalSlug || id)
  const alvo = globalSlug ? `global:${globalSlug}` : `${collectionSlug}:${id}`
  const comRevisao = fora && COM_REVISAO.has(code)
  const nome = NOMES[code] ?? code.toUpperCase()

  useEffect(() => {
    if (!fora) return
    let vivo = true
    fetch(`${api}/globals/idiomas?depth=0`, { credentials: 'include' })
      .then((r) => (r.ok ? r.json() : null))
      .then((j: Record<string, unknown> | null) => vivo && setAtiva(j ? Boolean(j[code]) : null))
      .catch(() => {})
    if (existe) {
      const caminho = globalSlug ? `globals/${globalSlug}` : `${collectionSlug}/${id}`
      const campos = (globalSlug
        ? config.globals.find((g) => g.slug === globalSlug)?.fields
        : config.collections.find((c) => c.slug === collectionSlug)?.fields) as unknown as CampoInfo[] | undefined
      fetch(`${api}/${caminho}?locale=all&draft=true&depth=0`, { credentials: 'include' })
        .then((r) => (r.ok ? r.json() : null))
        .then((doc: unknown) => vivo && doc && campos && setLida({ campos, doc }))
        .catch(() => {})
    }
    if (existe && COM_REVISAO.has(code)) {
      fetch(`${api}/traducoes?where[alvo][equals]=${encodeURIComponent(alvo)}&where[lingua][equals]=${code}&depth=1&limit=1`, { credentials: 'include' })
        .then((r) => (r.ok ? r.json() : null))
        .then((j: { docs?: Registo[] } | null) => vivo && setRegisto(j?.docs?.[0] ?? null))
        .catch(() => {})
      fetch(`${api}/traducoes/tradutor`, { credentials: 'include' })
        .then((r) => (r.ok ? r.json() : null))
        .then((j: { configurado?: boolean } | null) => vivo && setTradutor(Boolean(j?.configurado)))
        .catch(() => {})
    }
    return () => {
      vivo = false
    }
  }, [fora, existe, api, code, id, collectionSlug, globalSlug, config.globals, config.collections, alvo])

  const pedir = useCallback(
    async (caminho: 'automatica' | 'estado', extra: Record<string, unknown>, etiqueta: string) => {
      setATrabalhar(etiqueta)
      try {
        const r = await fetch(`${api}/traducoes/${caminho}`, {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ alvo, lingua: code, ...extra }),
        })
        const j = (await r.json().catch(() => ({}))) as { mensagem?: string; textos?: number; avisos?: string[] }
        if (!r.ok) throw new Error(j.mensagem || `Erro ${r.status}`)
        toast.success(caminho === 'automatica' ? (j.textos ? `${j.textos} textos traduzidos automaticamente. Reveja-os.` : 'Não havia textos por traduzir.') : (j.mensagem ?? 'Estado atualizado.'))
        if (j.avisos?.length) {
          // A página recarrega: o aviso fica numa janela, para não se perder.
          window.alert(`Ficam por traduzir à mão:\n\n${j.avisos.join('\n')}`)
        }
        window.location.reload()
      } catch (e) {
        toast.error(e instanceof Error ? e.message : 'Não foi possível concluir.')
        setATrabalhar(null)
      }
    },
    [api, alvo, code],
  )

  const traduzir = useCallback(() => {
    if (!window.confirm(`Traduzir automaticamente para ${nome.toLowerCase()} os textos vazios ou ainda iguais ao português? Os textos já traduzidos ficam como estão. A tradução fica por rever e só aparece no site depois do OK do Sócio.`)) return
    void pedir('automatica', {}, 'automatica')
  }, [nome, pedir])

  const copiar = useCallback(async () => {
    if (!window.confirm(`Copiar o conteúdo em português para ${nome.toLowerCase()}? Os campos já traduzidos ficam como estão, exceto os que seguem sempre o português (como o Horário), que passam a ser iguais ao português.`)) return
    setACopiar(true)
    try {
      if (globalSlug || COM_REVISAO.has(code)) {
        // A função do Payload 3.90 falha nos globais («Cannot read properties of undefined (reading 'config')») e,
        // nas coleções, não copia para textos vazios ('') nem atualiza os campos que seguem o português.
        const r = await fetch(`${api}/traducoes/copiar`, {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ alvo, lingua: code }),
        })
        const j = (await r.json().catch(() => ({}))) as { mensagem?: string; campos?: number }
        if (!r.ok) throw new Error(j.mensagem || `Erro ${r.status}`)
        if (!j.campos) {
          toast.info('Não havia nada para copiar: os campos já estão preenchidos ou estão vazios em português.')
          setACopiar(false)
          return
        }
      } else {
        await copyDataFromLocale({ collectionSlug, docID: id, globalSlug, fromLocale: 'pt', toLocale: code, overrideData: false })
      }
      toast.success('Conteúdo português copiado. Reveja e traduza cada campo.')
      window.location.reload()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Não foi possível copiar o conteúdo.')
      setACopiar(false)
    }
  }, [copyDataFromLocale, collectionSlug, id, globalSlug, code, nome, api, alvo])

  if (!fora) return null

  // Depois de traduzida (há registo), um texto igual ao português foi mantido assim e conta como traduzido.
  const estado: Estado | null = lida ? estadoTraducao(lida.campos, lida.doc, code, 'pt', { iguaisContam: Boolean(registo) }) : null
  const resumo = !existe
    ? 'Guarde primeiro a ficha em português; depois pode traduzi-la aqui.'
    : !estado
      ? 'A verificar a tradução…'
      : estado.total === 0
        ? 'Esta ficha não tem textos por traduzir.'
        : estado.traduzidos === estado.total
          ? `Todos os ${estado.total} textos estão traduzidos.`
          : `${estado.traduzidos} de ${estado.total} textos traduzidos.`
  const emFalta = estado && estado.emFalta.length ? estado.emFalta : []

  return (
    <div className="wsb-aviso-rascunho wsb-traducao" role="note">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 5h9M8.5 3v2M6 5c1 4 3.5 6.5 6.5 8M11 5c-1 4-4 7.5-7 9M13 21l4-10 4 10M14.4 18h5.2" />
      </svg>
      <div>
        <p>
          <strong>A editar em {nome.toLowerCase()}.</strong> {resumo} Os campos vazios mostram no site o conteúdo em português.
        </p>
        {emFalta.length > 0 && (
          <p className="wsb-traducao__falta">
            Por traduzir ({registo ? 'vazios' : 'vazios ou ainda iguais ao português'}): {emFalta.slice(0, MAX_EM_FALTA).join(', ')}
            {emFalta.length > MAX_EM_FALTA ? ` e mais ${emFalta.length - MAX_EM_FALTA}` : ''}.
          </p>
        )}
        {registo && estado && estado.iguais.length > 0 && (
          <p className="wsb-traducao__falta">
            Iguais ao português, mantidos (nome próprio, a mesma palavra ou texto provisório): {estado.iguais.slice(0, MAX_EM_FALTA).join(', ')}
            {estado.iguais.length > MAX_EM_FALTA ? ` e mais ${estado.iguais.length - MAX_EM_FALTA}` : ''}.
          </p>
        )}
        {estado && estado.vaziosPT.length > 0 && (
          <p className="wsb-traducao__falta">
            Vazios em português, nada a traduzir: {estado.vaziosPT.slice(0, MAX_EM_FALTA).join(', ')}
            {estado.vaziosPT.length > MAX_EM_FALTA ? ` e mais ${estado.vaziosPT.length - MAX_EM_FALTA}` : ''}. Preencha-os
            primeiro em português, se forem precisos.
          </p>
        )}
        {ativa === false && (
          <p className="wsb-traducao__falta">
            {nome} ainda não aparece no site: ligue-o em Definições › Idiomas quando a tradução estiver pronta.
          </p>
        )}
        {existe && comRevisao && <p className="wsb-traducao__falta">{textoEstado(registo)}</p>}
        {existe && (
          <p className="wsb-traducao__acoes">
            {comRevisao && (
              <button
                type="button"
                className="btn btn--style-primary btn--size-small btn--no-margin"
                onClick={traduzir}
                disabled={!tradutor || Boolean(aTrabalhar) || aCopiar || modificado}
                title={tradutor ? undefined : 'Falta configurar a chave gratuita da DeepL (DEEPL_API_KEY) no servidor.'}
              >
                <span className="btn__content">
                  <span className="btn__label">{aTrabalhar === 'automatica' ? 'A traduzir…' : 'Traduzir automaticamente'}</span>
                </span>
              </button>
            )}
            {comRevisao && !socio && podeRever && registo?.estado === 'automatica' && (
              <button type="button" className="btn btn--style-secondary btn--size-small btn--no-margin" onClick={() => pedir('estado', { acao: 'revista' }, 'revista')} disabled={Boolean(aTrabalhar) || modificado}>
                <span className="btn__content">
                  <span className="btn__label">Marcar como revista</span>
                </span>
              </button>
            )}
            {comRevisao && socio && (registo?.estado === 'automatica' || registo?.estado === 'revista') && (
              <button type="button" className="btn btn--style-primary btn--size-small btn--no-margin" onClick={() => pedir('estado', { acao: 'aprovar' }, 'aprovar')} disabled={Boolean(aTrabalhar) || modificado}>
                <span className="btn__content">
                  <span className="btn__label">{aTrabalhar === 'aprovar' ? 'A aprovar…' : 'Aprovar tradução'}</span>
                </span>
              </button>
            )}
            <button type="button" className="btn btn--style-secondary btn--size-small btn--no-margin" onClick={copiar} disabled={aCopiar || modificado}>
              <span className="btn__content">
                <span className="btn__label">{aCopiar ? 'A copiar…' : 'Copiar do português'}</span>
              </span>
            </button>
            {modificado && <span className="wsb-traducao__nota"> Guarde ou descarte as alterações antes de traduzir, copiar ou aprovar.</span>}
          </p>
        )}
      </div>
    </div>
  )
}
