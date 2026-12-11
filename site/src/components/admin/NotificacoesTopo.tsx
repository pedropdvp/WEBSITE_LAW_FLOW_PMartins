'use client'

import { toast, useAuth, useConfig } from '@payloadcms/ui'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import React, { useCallback, useEffect, useRef, useState } from 'react'

type Pedido = { id: number; titulo?: string; pedidoEm?: string; autor?: { nome?: string; email?: string } | number | null }

const INTERVALO_MS = 60_000
const CHAVE_AVISO = 'wsb-rascunhos-avisados'

const quem = (p: Pedido) => (typeof p.autor === 'object' && p.autor ? p.autor.nome || p.autor.email : '') || 'Colaborador'
const quando = (iso?: string) =>
  iso ? new Date(iso).toLocaleString('pt-PT', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : ''

/**
 * Notificações do Sócio, no topo do back-office: um sino com o número de
 * rascunhos por aprovar. Atualiza a cada minuto e ao voltar ao separador; um
 * pedido novo aparece também como aviso no canto do ecrã.
 */
export function NotificacoesTopo() {
  const { user } = useAuth()
  const { config } = useConfig()
  const pathname = usePathname()
  const socio = ['socio', 'admin'].includes((user as { perfil?: string } | null)?.perfil ?? '')
  const [pedidos, setPedidos] = useState<Pedido[]>([])
  const [total, setTotal] = useState(0)
  const [aberto, setAberto] = useState(false)
  const caixa = useRef<HTMLDivElement>(null)
  const admin = config.routes.admin

  const carregar = useCallback(async () => {
    try {
      const r = await fetch(
        `${config.serverURL}${config.routes.api}/rascunhos?where[estado][equals]=pendente&sort=-pedidoEm&limit=5&depth=1`,
        { credentials: 'include' },
      )
      if (!r.ok) return
      const j = (await r.json()) as { docs: Pedido[]; totalDocs: number }
      setPedidos(j.docs)
      setTotal(j.totalDocs)
      // Aviso no canto só para pedidos que este navegador ainda não mostrou.
      let vistos: number[] = []
      try {
        vistos = JSON.parse(sessionStorage.getItem(CHAVE_AVISO) ?? '[]') as number[]
      } catch {}
      const novos = j.docs.filter((p) => !vistos.includes(p.id))
      if (novos.length) {
        toast.info(
          novos.length === 1
            ? `${quem(novos[0])} pediu aprovação de um rascunho: ${novos[0].titulo ?? ''}`
            : `Tem ${j.totalDocs} rascunhos à espera de aprovação.`,
        )
        try {
          sessionStorage.setItem(CHAVE_AVISO, JSON.stringify([...vistos, ...novos.map((p) => p.id)].slice(-200)))
        } catch {}
      }
    } catch {}
  }, [config.serverURL, config.routes.api])

  useEffect(() => {
    if (!socio) return
    // Primeira leitura logo a seguir à pintura; depois, a cada minuto.
    const t0 = window.setTimeout(() => void carregar(), 0)
    const t = window.setInterval(() => void carregar(), INTERVALO_MS)
    const aoVoltar = () => document.visibilityState === 'visible' && void carregar()
    document.addEventListener('visibilitychange', aoVoltar)
    return () => {
      window.clearTimeout(t0)
      window.clearInterval(t)
      document.removeEventListener('visibilitychange', aoVoltar)
    }
  }, [socio, carregar, pathname])

  useEffect(() => {
    if (!aberto) return
    const fora = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !caixa.current?.contains(e.target as Node)) setAberto(false)
    }
    document.addEventListener('mousedown', fora)
    document.addEventListener('keydown', fora)
    return () => {
      document.removeEventListener('mousedown', fora)
      document.removeEventListener('keydown', fora)
    }
  }, [aberto])

  if (!socio) return null
  const rotulo = total === 0 ? 'Sem rascunhos por aprovar' : total === 1 ? '1 rascunho por aprovar' : `${total} rascunhos por aprovar`

  return (
    <div className="wsb-topo-local wsb-notificacoes" ref={caixa}>
      <button
        type="button"
        className={['wsb-topo-btn', total > 0 && 'wsb-notificacoes--alerta'].filter(Boolean).join(' ')}
        aria-haspopup="true"
        aria-expanded={aberto}
        aria-label={`Notificações: ${rotulo}`}
        title={rotulo}
        onClick={() => setAberto((a) => !a)}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.9 1.9 0 0 0 3.4 0" />
        </svg>
        {total > 0 && (
          <span className="wsb-notificacoes-contador" aria-hidden="true">
            {total > 99 ? '99+' : total}
          </span>
        )}
      </button>
      {aberto && (
        <div className="wsb-topo-lista wsb-notificacoes-lista" role="dialog" aria-label="Notificações">
          <p className="wsb-notificacoes-titulo">{rotulo}</p>
          {pedidos.length > 0 && (
            <ul>
              {pedidos.map((p) => (
                <li key={p.id}>
                  <Link href={`${admin}/collections/rascunhos/${p.id}`} prefetch={false} onClick={() => setAberto(false)}>
                    <strong>{p.titulo || 'Sem título'}</strong>
                    <span>
                      {quem(p)} · {quando(p.pedidoEm)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <Link className="wsb-notificacoes-todos" href={`${admin}/collections/rascunhos?where[estado][equals]=pendente`} prefetch={false} onClick={() => setAberto(false)}>
            Ver todos os rascunhos
          </Link>
        </div>
      )}
    </div>
  )
}
