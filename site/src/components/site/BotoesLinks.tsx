import React from 'react'

import { LinkSitio } from './LinkSitio'
import type { LinkSite } from '@/lib/site-data'

/** Botões vindos de Links no back-office (estilo principal ou secundário). */
export function BotoesLinks({ botoes, botao }: { botoes: LinkSite[]; botao: string }) {
  if (botoes.length === 0) return null
  return (
    <div className="hero-ctas">
      {botoes.map((b) => (
        <LinkSitio
          key={b.id}
          className={b.estilo === 'secundario' ? 'btn btn-secondary' : 'btn btn-primary'}
          data-botao={botao}
          href={b.link}
        >
          {b.rotulo}
        </LinkSitio>
      ))}
    </div>
  )
}
