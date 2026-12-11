'use client'

import { toast } from '@payloadcms/ui'
import { useRouter } from 'next/navigation'
import React, { useState } from 'react'

/**
 * Cria a página de uma lista (Equipa, Áreas de prática, Artigos) com os textos
 * que o site mostra hoje, já publicada, e abre-a para editar.
 */
export function CriarPaginaLista(p: { api: string; admin: string; slug: string; seccao: string; titulo: string; introducao: string; voltar?: string }) {
  const router = useRouter()
  const [aguardar, setAguardar] = useState(false)
  const criar = async () => {
    setAguardar(true)
    try {
      const r = await fetch(`${p.api}/paginas`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ titulo: p.titulo, slug: p.slug, introducao: p.introducao, aImplementar: false, _status: 'published' }),
      })
      const j = (await r.json().catch(() => ({}))) as { doc?: { id: number }; errors?: { message?: string }[] }
      if (r.ok && j.doc) router.push(`${p.admin}/collections/paginas/${j.doc.id}${p.voltar ? `?${p.voltar}` : ''}`)
      else toast.error(j.errors?.[0]?.message ?? 'Não foi possível criar a página.')
    } finally {
      setAguardar(false)
    }
  }
  return (
    <button type="button" className="wsb-topo-btn" disabled={aguardar} onClick={() => void criar()}>
      {aguardar ? 'A criar…' : `Página ${p.seccao}: criar o título e a introdução (com os textos atuais)`}
    </button>
  )
}
