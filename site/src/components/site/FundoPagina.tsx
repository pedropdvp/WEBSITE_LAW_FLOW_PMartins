import type { CSSProperties } from 'react'
import React from 'react'

import { fundoPagina, type FundoHero, type FundoPaginaGuardado } from '@/lib/fundo'
import { mediaURL } from '@/lib/site-data'

/** Fundo escolhido para a página (Fundo da página, no menu da página): classes e variáveis para a secção, e a fotografia. */
export function lerFundoPagina(r: (FundoPaginaGuardado & { fotografia?: unknown }) | null | undefined): FundoHero {
  return fundoPagina(r, r?.tipo === 'fotografia' ? mediaURL(r.fotografia, 'largo') : null)
}

/** Classes e estilo a juntar à secção da página, com as distâncias já calculadas. */
export function secaoComFundo(base: string, fundo: FundoHero, estilo?: CSSProperties): { className: string; style: CSSProperties } {
  return { className: [base, ...fundo.classes].join(' '), style: { ...estilo, ...fundo.estilo } as CSSProperties }
}

/** Camada do fundo, por trás do conteúdo da secção (a secção leva `secaoComFundo`). Só desenha com cor ou fotografia. */
export function CamadaFundoPagina({ fundo }: { fundo: FundoHero }) {
  const cor = fundo.classes.includes('pg-fundo-cor')
  if (!cor && !fundo.foto) return null
  return (
    <div className={cor ? 'pg-fundo pg-fundo-camada-cor' : 'pg-fundo'} aria-hidden>
      {fundo.foto && (
        <>
          {fundo.mosaico ? (
            <div className="pg-fundo-mosaico" style={{ backgroundImage: `url("${fundo.foto.url}")`, backgroundPosition: fundo.posicao }} />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={fundo.foto.url} alt="" loading="lazy" decoding="async" style={{ objectPosition: fundo.posicao }} />
          )}
          <span className="pg-fundo-veu" />
        </>
      )}
    </div>
  )
}
