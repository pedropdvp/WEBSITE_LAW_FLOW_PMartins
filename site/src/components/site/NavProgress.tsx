'use client'

import { usePathname } from 'next/navigation'
import React, { useEffect, useState } from 'react'
import { useTextos } from '@/components/site/Lingua'

/**
 * Barra fina no topo, mostrada no instante em que se clica numa ligação
 * interna e retirada quando a página nova chega. Dá resposta visual imediata
 * ao clique (plano: menos de 100 ms) sem um loading.tsx, que obrigaria o
 * servidor a responder 200 mesmo às páginas inexistentes.
 */
export function NavProgress() {
  const t = useTextos()
  const pathname = usePathname()
  const [ativo, setAtivo] = useState(false)
  const [paginaAnterior, setPaginaAnterior] = useState(pathname)

  // A página mudou (por clique, "Voltar" ou outro meio): a navegação terminou.
  // Padrão do React para ajustar estado quando uma prop muda, sem efeito extra.
  if (pathname !== paginaAnterior) {
    setPaginaAnterior(pathname)
    setAtivo(false)
  }

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null
      if (!a || a.target === '_blank' || a.hasAttribute('download')) return
      const url = new URL(a.href, window.location.href)
      if (url.origin !== window.location.origin || url.pathname === window.location.pathname) return
      if (url.pathname.startsWith('/admin') || url.pathname.startsWith('/auth') || url.pathname.startsWith('/api')) return
      setAtivo(true)
    }
    document.addEventListener('click', onClick, true)
    return () => document.removeEventListener('click', onClick, true)
  }, [])

  // Segurança: nunca deixar a barra presa se a navegação falhar.
  useEffect(() => {
    if (!ativo) return
    const t = window.setTimeout(() => setAtivo(false), 10000)
    return () => window.clearTimeout(t)
  }, [ativo])

  return (
    <>
      {ativo && <div className="carregar-barra" aria-hidden="true" />}
      <span className="sr" role="status" aria-live="polite">
        {ativo ? t.comum.aCarregar : ''}
      </span>
    </>
  )
}
