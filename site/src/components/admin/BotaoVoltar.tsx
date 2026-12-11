'use client'

import { useAuth, useConfig, useDocumentInfo, useFormFields } from '@payloadcms/ui'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import React, { useEffect, useSyncExternalStore } from 'react'

/**
 * «‹ Voltar a …» por baixo do título, sempre que há para onde voltar (pedido
 * de 10-11-2026):
 *
 * 1. a página foi aberta a partir de outro menu ou link (?voltar=…&de=…,
 *    guardado no separador para continuar depois de gravar);
 * 2. uma página de lista (Agendamento, Equipa, Áreas de prática, Artigos):
 *    volta à lista respetiva;
 * 3. um registo de uma lista (um advogado, um link, um utilizador…): volta à
 *    lista. As páginas do «Menu» só voltam à lista para o Administrador (é ele
 *    quem a vê); as páginas fixas (Sobre Nós…) abrem-se no próprio botão.
 *
 * Nas páginas de Definições e Menus (globais), só no caso 1.
 */
const DA_LISTA: Record<string, { colecao: string; de: string }> = {
  agendamento: { colecao: 'agendamentos', de: 'Agendamentos' },
  equipa: { colecao: 'advogados', de: 'Equipa' },
  'areas-de-pratica': { colecao: 'areas', de: 'Áreas de prática' },
  artigos: { colecao: 'artigos', de: 'Artigos & Publicações' },
}

/** Páginas com botão próprio no menu lateral ou noutro menu: sem «Voltar a Menu». */
const PAGINAS_FIXAS = ['sobre-nos', 'politica-de-cookies', 'politica-de-privacidade', 'contactos']

const seguro = (v: string | null, admin: string) => (v && v.startsWith(`${admin}/`) && !v.startsWith('//') && !v.includes('..') ? v : null)

export function BotaoVoltar({ colecao, rotulo }: { colecao?: string; rotulo?: string }) {
  const params = useSearchParams()
  const { id, globalSlug } = useDocumentInfo()
  const { config } = useConfig()
  const { user } = useAuth()
  const admin = config.routes.admin
  const chave = `wsb-voltar-${colecao ?? globalSlug ?? 'x'}-${id ?? 'novo'}`
  const slug = useFormFields(([f]) => f.slug?.value) as string | undefined

  const doEndereco = (() => {
    const destino = seguro(params.get('voltar'), admin)
    const de = params.get('de')
    return destino && de ? { destino, de } : null
  })()
  const guardado = useSyncExternalStore(
    () => () => {},
    () => {
      try {
        return sessionStorage.getItem(chave)
      } catch {
        return null
      }
    },
    () => null,
  )
  useEffect(() => {
    if (!doEndereco) return
    try {
      sessionStorage.setItem(chave, JSON.stringify(doEndereco))
    } catch {
      /* sem armazenamento: fica só enquanto o endereço o tiver */
    }
  }, [chave, doEndereco?.destino, doEndereco?.de]) // eslint-disable-line react-hooks/exhaustive-deps

  const daSessao = (() => {
    try {
      const g = JSON.parse(guardado ?? 'null') as { destino?: string; de?: string } | null
      const d = seguro(g?.destino ?? null, admin)
      return d && g?.de ? { destino: d, de: g.de } : null
    } catch {
      return null
    }
  })()

  const daColecao = (() => {
    if (!colecao) return null
    if (colecao === 'paginas') {
      const lista = slug ? DA_LISTA[slug] : undefined
      if (lista) return { destino: `${admin}/collections/${lista.colecao}`, de: lista.de }
      const ehAdmin = (user as { perfil?: string } | null)?.perfil === 'admin'
      return ehAdmin && !PAGINAS_FIXAS.includes(slug ?? '') ? { destino: `${admin}/collections/paginas`, de: rotulo ?? 'Menu' } : null
    }
    return { destino: `${admin}/collections/${colecao}`, de: rotulo ?? colecao }
  })()

  const origem = doEndereco ?? daSessao ?? daColecao
  if (!origem) return null
  return (
    <div className="wsb-voltar">
      <Link className="wsb-topo-btn wsb-voltar-btn" href={origem.destino} prefetch={false}>
        Voltar a {origem.de}
      </Link>
    </div>
  )
}
