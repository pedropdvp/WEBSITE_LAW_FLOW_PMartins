import Link from '@/components/site/Link'
import React from 'react'

import { LinkSitio } from './LinkSitio'
import { getTextos } from '@/lib/textos'

/**
 * Barra fixa do telemóvel (abaixo de 768 px): Ligar · Marcar · WhatsApp.
 * Ligar usa o telefone geral (Rodapé e contactos); Marcar, o botão do topo
 * (Links); WhatsApp, o número de Rodapé e contactos (ou o de um escritório). Sem esse
 * número, o botão leva aos Contactos, como no protótipo.
 */
export async function BarraMovel({
  telefone,
  cta,
  whatsapp,
}: {
  telefone?: string | null
  cta?: { rotulo: string; link: string }
  whatsapp?: string | null
}) {
  const t = await getTextos()
  const digitos = (n: string) => n.replace(/\D/g, '')
  return (
    <nav className="mbar" aria-label={t.menu.acoesRapidas}>
      <LinkSitio href={telefone ? `tel:+${digitos(telefone)}` : '/contactos'}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M5 4h3l1.5 4.5-2 1.2a11 11 0 0 0 6.8 6.8l1.2-2L20 16v3a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z" />
        </svg>
        {t.menu.ligar}
      </LinkSitio>
      {cta ? (
        <LinkSitio className="p" href={cta.link}>
          {cta.rotulo.split(' ')[0]}
          <span className="sr"> {cta.rotulo.split(' ').slice(1).join(' ')}</span>
        </LinkSitio>
      ) : (
        <span />
      )}
      {whatsapp ? (
        <a href={`https://wa.me/${digitos(whatsapp)}`} target="_blank" rel="noopener noreferrer">
          <WhatsIcon />
          {t.menu.whatsapp}<span className="sr">{t.comum.novoSeparador}</span>
        </a>
      ) : (
        <Link href="/contactos" title={t.menu.whatsappImplementar}>
          <WhatsIcon />
          WhatsApp
        </Link>
      )}
    </nav>
  )
}

const WhatsIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M4 20l1.3-4A8 8 0 1 1 8 18.7z" />
  </svg>
)
