'use client'

import { toast, useAuth, useConfig } from '@payloadcms/ui'
import { useRouter } from 'next/navigation'
import React, { useState } from 'react'

import { periodoDe } from '@/lib/faturacao'

/** Plataforma > Cobranças: gera a cobrança de um mês a partir das opções mensais (só o Administrador). */
export function GerarCobranca() {
  const { user } = useAuth()
  const { config } = useConfig()
  const router = useRouter()
  const [periodo, setPeriodo] = useState(() => periodoDe(new Date()))
  const [aGerar, setAGerar] = useState(false)
  if ((user as { perfil?: string } | null)?.perfil !== 'admin') return null

  async function gerar() {
    setAGerar(true)
    try {
      const r = await fetch(`${config.serverURL}${config.routes.api}/cobrancas/gerar`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ periodo }),
      })
      const j = (await r.json().catch(() => ({}))) as { mensagem?: string }
      if (r.ok) {
        toast.success(j.mensagem ?? 'Cobrança criada.')
        router.refresh()
      } else toast.error(j.mensagem ?? 'Não foi possível gerar a cobrança.')
    } finally {
      setAGerar(false)
    }
  }

  return (
    <div className="wsb-gerar-cobranca">
      <label htmlFor="wsb-periodo-cobranca">Mês</label>
      <input id="wsb-periodo-cobranca" type="month" value={periodo} onChange={(e) => setPeriodo(e.target.value)} />
      <button type="button" className="btn btn--style-primary btn--size-medium btn--no-margin" onClick={gerar} disabled={aGerar || !periodo}>
        {aGerar ? 'A gerar…' : 'Gerar cobrança do mês'}
      </button>
    </div>
  )
}
