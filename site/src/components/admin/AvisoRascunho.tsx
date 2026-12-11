'use client'

import { useAuth, useConfig, useDocumentInfo } from '@payloadcms/ui'
import Link from 'next/link'
import React, { useEffect, useState } from 'react'

type Pedido = { id: number | string; autorNome: string | null }

/**
 * Topo do formulário nas coleções com aprovação (Páginas, Áreas, Equipa,
 * Artigos).
 *
 * - Advogados e Assistentes veem que as alterações ficam em rascunho até um
 *   Sócio as publicar (a regra é aplicada no servidor, access/workflow.ts).
 * - O Sócio vê se o conteúdo tem um pedido de aprovação em aberto: pode editar
 *   o rascunho antes de o aprovar e voltar ao pedido (pedido de 08-11-2026).
 */
export function AvisoRascunho() {
  const { user } = useAuth()
  const { id, collectionSlug } = useDocumentInfo()
  const { config } = useConfig()
  const socio = ['socio', 'admin'].includes((user as { perfil?: string } | null)?.perfil ?? '')
  const [pedido, setPedido] = useState<Pedido | null>(null)

  useEffect(() => {
    if (!socio || !id || !collectionSlug) return
    const q = new URLSearchParams({
      'where[colecao][equals]': collectionSlug,
      'where[documento][equals]': String(id),
      'where[estado][equals]': 'pendente',
      limit: '1',
      depth: '1',
    })
    let ativo = true
    fetch(`${config.serverURL}${config.routes.api}/rascunhos?${q}`, { credentials: 'include' })
      .then((r) => (r.ok ? r.json() : null))
      .then((j: { docs?: { id: number | string; autor?: { nome?: string; email?: string } | null }[] } | null) => {
        const d = j?.docs?.[0]
        if (ativo) setPedido(d ? { id: d.id, autorNome: d.autor?.nome ?? d.autor?.email ?? null } : null)
      })
      .catch(() => {})
    return () => {
      ativo = false
    }
  }, [socio, id, collectionSlug, config.serverURL, config.routes.api])

  if (!user) return null

  if (socio) {
    if (!pedido) return null
    return (
      <div className="wsb-aviso-rascunho" role="note">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 7v5l3 2" />
        </svg>
        <p>
          <strong>Rascunho por aprovar{pedido.autorNome ? `, de ${pedido.autorNome}` : ''}.</strong> Pode alterá-lo antes de o aprovar: faça as
          alterações e carregue em &laquo;Guardar rascunho&raquo;; depois volte ao pedido para o aprovar. &laquo;Publicar alterações&raquo; aprova-o já.{' '}
          <Link href={`${config.routes.admin}/collections/rascunhos/${pedido.id}`} prefetch={false}>
            Voltar ao pedido
          </Link>
        </p>
      </div>
    )
  }

  return (
    <div className="wsb-aviso-rascunho" role="note">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 7v5l3 2" />
      </svg>
      <p>
        <strong>As suas alterações ficam em rascunho até um Sócio as publicar.</strong> Use &laquo;Guardar rascunho&raquo;; o Sócio revê e
        publica. Até lá, o site continua a mostrar a versão publicada.
      </p>
    </div>
  )
}
