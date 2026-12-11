'use client'

import { useEhAtual } from '@/components/site/Lingua'
import React from 'react'

import { LinkSitio } from './LinkSitio'

type Item = { id?: string | number | null; rotulo: string; link: string }

/**
 * Entradas do menu (cabeçalho e rodapé), vindas de Links no back-office. Marca a página atual com
 * aria-current, para o visitante e o leitor de ecrã saberem onde estão.
 */
export function MenuLinks({ itens, className }: { itens: Item[]; className?: string }) {
  const atual = useEhAtual()

  return (
    <ul className={className}>
      {itens.map((i) => (
        <li key={i.id ?? i.link}>
          <LinkSitio href={i.link} aria-current={atual(i.link) ? 'page' : undefined}>
            {i.rotulo}
          </LinkSitio>
        </li>
      ))}
    </ul>
  )
}
