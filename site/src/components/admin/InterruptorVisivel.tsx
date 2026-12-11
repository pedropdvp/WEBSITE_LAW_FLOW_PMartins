'use client'

import { toast, useConfig, useField } from '@payloadcms/ui'
import type { CheckboxFieldClientComponent } from 'payload'
import { useRouter } from 'next/navigation'
import React, { useCallback, useEffect, useId, useState } from 'react'

import { ALVOS_VISIBILIDADE, type AlvoVisibilidade } from '@/lib/visibilidade-alvos'

/**
 * «Visível no site», sempre em primeiro lugar e com o mesmo aspeto em todos os
 * menus do back-office (pedido de 10-11-2026).
 *
 * - InterruptorVisivel: muda logo (sem «Guardar»), nas listas (Agendamentos,
 *   Áreas de prática, Artigos & Publicações, Equipa, Redes sociais) e no Início.
 *   Só o Sócio muda; os outros perfis veem o estado.
 * - CampoVisivelNoSite: o mesmo quadro como campo de um formulário (Fundo,
 *   Rodapé, Contactos, Sobre Nós e as outras páginas), gravado com
 *   «Guardar» ou «Publicar alterações».
 */
function Quadro({
  visivel,
  desativado,
  aoMudar,
  sim,
  nao,
  nota,
}: {
  visivel: boolean
  desativado: boolean
  aoMudar: (v: boolean) => void
  sim: string
  nao: string
  nota?: string | null
}) {
  const id = useId()
  return (
    <div className={`wsb-visibilidade wsb-visibilidade-topo ${visivel ? 'wsb-visibilidade--sim' : 'wsb-visibilidade--nao'}`}>
      <label className="wsb-visibilidade-interruptor">
        <input type="checkbox" role="switch" checked={visivel} disabled={desativado} aria-describedby={id} onChange={(e) => aoMudar(e.target.checked)} />
        <span>Visível no site</span>
      </label>
      <p id={id}>
        {visivel ? sim : nao}
        {nota ? ` ${nota}` : ''}
      </p>
    </div>
  )
}

export function InterruptorVisivel({ alvo }: { alvo: AlvoVisibilidade }) {
  const { sim, nao } = ALVOS_VISIBILIDADE[alvo]
  const { config } = useConfig()
  const router = useRouter()
  const api = `${config.serverURL}${config.routes.api}`
  const [estado, setEstado] = useState<{ visivel: boolean; podeMudar: boolean; nota?: string | null } | null>(null)
  const [aguardar, setAguardar] = useState(false)

  const carregar = useCallback(async () => {
    const r = await fetch(`${api}/paginas/visibilidade?alvo=${encodeURIComponent(alvo)}`, { credentials: 'include' })
    if (r.ok) setEstado((await r.json()) as { visivel: boolean; podeMudar: boolean; nota?: string | null })
  }, [api, alvo])

  useEffect(() => {
    const t = window.setTimeout(() => void carregar(), 0)
    return () => window.clearTimeout(t)
  }, [carregar])

  if (!estado) return null

  const mudar = async (visivel: boolean) => {
    setAguardar(true)
    try {
      const r = await fetch(`${api}/paginas/visibilidade`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ alvo, visivel }),
      })
      const j = (await r.json().catch(() => ({}))) as { mensagem?: string }
      if (r.ok) {
        toast.success(j.mensagem ?? 'Feito.')
        await carregar()
        router.refresh()
      } else toast.error(j.mensagem ?? 'Não foi possível mudar a visibilidade.')
    } finally {
      setAguardar(false)
    }
  }

  return (
    <Quadro
      visivel={estado.visivel}
      desativado={!estado.podeMudar || aguardar}
      aoMudar={(v) => void mudar(v)}
      sim={sim}
      nao={nao}
      nota={estado.nota ?? (estado.podeMudar ? null : 'Só o Sócio muda esta opção.')}
    />
  )
}

/** Campo «visivel» (checkbox) com o quadro «Visível no site»; textos em clientProps. */
export const CampoVisivelNoSite: CheckboxFieldClientComponent = (props) => {
  const { path, readOnly } = props
  const { sim, nao, nota } = props as unknown as { sim?: string; nao?: string; nota?: string }
  const { value, setValue } = useField<boolean>({ path })
  return (
    <div className="field-type wsb-campo-visivel">
      <Quadro
        visivel={value !== false}
        desativado={Boolean(readOnly)}
        aoMudar={(v) => setValue(v)}
        sim={sim ?? 'Aparece no site.'}
        nao={nao ?? 'Escondido: não aparece no site. Continua guardado e pode voltar a ligar-se.'}
        nota={readOnly ? 'Só o Sócio muda esta opção.' : (nota ?? 'Carregue em «Guardar» para aplicar.')}
      />
    </div>
  )
}
