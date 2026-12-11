'use client'

import Link from '@/components/site/Link'
import React from 'react'
import { useTextos } from '@/components/site/Lingua'

/**
 * Um link vindo do back-office (Links), com o comportamento certo para o
 * destino: caminho do site (navegação sem recarregar), https:// (novo
 * separador, avisado ao leitor de ecrã), mailto: ou tel:.
 */
export function LinkSitio({
  href,
  className,
  children,
  ...resto
}: { href: string; className?: string; children: React.ReactNode } & Omit<
  React.AnchorHTMLAttributes<HTMLAnchorElement>,
  'href'
>) {
  const t = useTextos()
  if (href.startsWith('/')) {
    return (
      <Link href={href} className={className} {...resto}>
        {children}
      </Link>
    )
  }
  if (href.startsWith('https://')) {
    return (
      <a href={href} className={className} target="_blank" rel="noopener noreferrer" {...resto}>
        {children}
        <span className="sr">{t.comum.novoSeparador}</span>
      </a>
    )
  }
  return (
    <a href={href} className={className} {...resto}>
      {children}
    </a>
  )
}
