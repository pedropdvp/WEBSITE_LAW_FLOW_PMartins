'use client'

import NextLink from 'next/link'
import React from 'react'

import { useCaminho } from './Lingua'

/**
 * O Link do Next.js com o endereço na língua da página: os caminhos do site
 * (/equipa, /areas-de-pratica/…) ganham o prefixo e os segmentos traduzidos
 * (/en/team, /en/practice-areas/…). Usar em todo o site em vez de next/link.
 */
export default function Link({ href, ...resto }: React.ComponentProps<typeof NextLink>) {
  const caminho = useCaminho()
  return <NextLink href={typeof href === 'string' ? caminho(href) : href} {...resto} />
}
