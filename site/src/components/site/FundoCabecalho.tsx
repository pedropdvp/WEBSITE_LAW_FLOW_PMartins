import type { CSSProperties } from 'react'
import React from 'react'

import { fundoCabecalho, type FundoHero, type FundoPaginaGuardado } from '@/lib/fundo'
import { mediaURL } from '@/lib/site-data'

/** Fundo escolhido em Início › Cabeçalho (barra do topo ou faixa por trás da barra flutuante). */
export function lerFundoCabecalho(
  r: (FundoPaginaGuardado & { fotografia?: unknown }) | null | undefined,
  opcoes: { transparente?: boolean } = {},
): FundoHero {
  return fundoCabecalho(r, r?.tipo === 'fotografia' ? mediaURL(r.fotografia, 'largo') : null, opcoes)
}

/**
 * Camada do fundo (cor ou fotografia, com a opacidade da transparência). `className`: `hdr-camada` dentro da
 * barra (a camada fica por trás do logotipo e dos botões) ou `hdr-faixa` na faixa por trás da barra flutuante.
 */
export function CamadaCabecalho({ fundo, className }: { fundo: FundoHero; className: 'hdr-camada' | 'hdr-faixa' }) {
  const cor = fundo.classes.includes('hdr-fundo-cor')
  if (!cor && !fundo.foto) return null
  return (
    <div className={cor ? `${className} hdr-camada-cor` : className} style={fundo.estilo as CSSProperties} aria-hidden>
      {fundo.foto && (
        <>
          {fundo.mosaico ? (
            <div className="hdr-camada-mosaico" style={{ backgroundImage: `url("${fundo.foto.url}")`, backgroundPosition: fundo.posicao }} />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element -- fundo decorativo, já em WebP (tamanho «largo» do Media)
            <img src={fundo.foto.url} alt="" loading="lazy" decoding="async" style={{ objectPosition: fundo.posicao }} />
          )}
          <span className="hdr-camada-veu" />
        </>
      )}
    </div>
  )
}
