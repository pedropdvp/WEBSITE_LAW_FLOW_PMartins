'use client'

import type { DefaultCellComponentProps } from 'payload'
import { useConfig } from '@payloadcms/ui'
import React, { useEffect, useState } from 'react'

import { type CampoInfo, type EstadoTraducao, estadoTraducao } from '@/lib/estado-traducao'

const LINGUAS = [
  { code: 'en', sigla: 'EN', nome: 'inglês' },
  { code: 'fr', sigla: 'FR', nome: 'francês' },
  { code: 'es', sigla: 'ES', nome: 'espanhol' },
] as const

type Estados = Partial<Record<(typeof LINGUAS)[number]['code'], EstadoTraducao>>
type Revisao = 'automatica' | 'revista' | 'aprovada'
const SUFIXO: Record<Revisao, string> = { automatica: ' · por rever', revista: ' · falta Sócio', aprovada: '' }
const EXPLICA: Record<Revisao, string> = {
  automatica: 'tradução automática por rever',
  revista: 'revista, à espera do OK do Sócio',
  aprovada: 'aprovada pelo Sócio',
}

/**
 * Coluna «Traduções» das listas: quanto de cada ficha já está traduzido em
 * inglês, francês e espanhol (os mesmos textos que conta o painel «A editar em…»
 * dentro da ficha). «EN ✓» = tudo traduzido; «FR 2/5» = 2 de 5 textos.
 */
export function TraducoesCell({ rowData, collectionSlug }: DefaultCellComponentProps) {
  const { config } = useConfig()
  const [doc, setDoc] = useState<unknown>(null)
  const [revisoes, setRevisoes] = useState<Partial<Record<string, Revisao>>>({})
  const id = (rowData as { id?: number | string } | undefined)?.id

  useEffect(() => {
    if (id == null) return
    let vivo = true
    fetch(`${config.serverURL}${config.routes.api}/${collectionSlug}/${id}?locale=all&draft=true&depth=0`, { credentials: 'include' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: unknown) => {
        if (vivo && d) setDoc(d)
      })
      .catch(() => {})
    fetch(`${config.serverURL}${config.routes.api}/traducoes?where[alvo][equals]=${encodeURIComponent(`${collectionSlug}:${id}`)}&limit=5&depth=0`, { credentials: 'include' })
      .then((r) => (r.ok ? r.json() : null))
      .then((j: { docs?: { lingua: string; estado: Revisao }[] } | null) => {
        if (vivo && j?.docs) setRevisoes(Object.fromEntries(j.docs.map((d) => [d.lingua, d.estado])))
      })
      .catch(() => {})
    return () => {
      vivo = false
    }
  }, [id, collectionSlug, config.serverURL, config.routes.api])

  const campos = config.collections.find((c) => c.slug === collectionSlug)?.fields as unknown as CampoInfo[] | undefined
  if (!doc || !campos) return <span style={{ color: 'var(--theme-elevation-500)' }}>…</span>
  // Depois de traduzida numa língua, um texto igual ao português (nome próprio) conta como traduzido.
  const estados = Object.fromEntries(
    LINGUAS.map((l) => [l.code, estadoTraducao(campos, doc, l.code, 'pt', { iguaisContam: Boolean(revisoes[l.code]) })]),
  ) as Estados

  return (
    <span style={{ display: 'inline-flex', flexWrap: 'wrap', gap: 4 }}>
      {LINGUAS.map((l) => {
        const e = estados[l.code]
        if (!e) return null
        const revisao = revisoes[l.code]
        const noSite = !revisao || revisao === 'aprovada'
        const completa = e.total > 0 && e.traduzidos === e.total && noSite
        const base = e.total === 0 ? `${l.sigla} —` : completa ? `${l.sigla} ✓` : `${l.sigla} ${e.traduzidos}/${e.total}`
        const texto = base + (revisao ? SUFIXO[revisao] : '')
        const titulo =
          (e.total === 0
            ? `Sem textos por traduzir em ${l.nome}`
            : `${e.traduzidos} de ${e.total} textos traduzidos em ${l.nome}`) + (revisao ? `; ${EXPLICA[revisao]}` : '')
        return (
          <span
            key={l.code}
            title={titulo}
            aria-label={titulo}
            style={{
              display: 'inline-block',
              padding: '2px 6px',
              borderRadius: 4,
              fontSize: 12,
              whiteSpace: 'nowrap',
              border: '1px solid var(--theme-elevation-150)',
              color: completa ? 'var(--theme-text)' : 'var(--theme-elevation-600)',
              background: completa ? 'var(--theme-elevation-50)' : 'transparent',
            }}
          >
            {texto}
          </span>
        )
      })}
    </span>
  )
}
