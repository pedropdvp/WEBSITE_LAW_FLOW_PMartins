'use client'

import React, { useCallback, useEffect, useState, useSyncExternalStore } from 'react'
import { useTextos } from '@/components/site/Lingua'

export type Diapositivo = { url: string; alt: string; legenda?: string | null }
export type Ajuste = 'conter' | 'preencher' | 'esticar'

const MOVIMENTO = '(prefers-reduced-motion: reduce)'
const subscrever = (aviso: () => void) => {
  const mq = window.matchMedia(MOVIMENTO)
  mq.addEventListener('change', aviso)
  return () => mq.removeEventListener('change', aviso)
}

/**
 * Carrossel de imagens do destaque da página Início, no espaço do vídeo
 * (16:9). O ajuste das imagens vem do back-office: inteiras (por omissão),
 * a preencher o espaço ou esticadas. Avança sozinho, com botões de anterior,
 * pausa e seguinte (WCAG 2.2.2); com "reduzir movimento" ativo começa parado
 * e muda sem transição.
 */
export function HeroCarrossel({
  itens,
  intervalo,
  ajuste = 'conter',
}: {
  itens: Diapositivo[]
  intervalo: number
  ajuste?: Ajuste
}) {
  const t = useTextos()
  const [atual, setAtual] = useState(0)
  // null = ainda sem escolha do visitante: avança sozinho, salvo "reduzir movimento".
  const [escolha, setEscolha] = useState<boolean | null>(null)
  const reduzido = useSyncExternalStore(
    subscrever,
    () => window.matchMedia(MOVIMENTO).matches,
    () => false,
  )
  const aTocar = escolha ?? !reduzido
  const setATocar = (fn: (v: boolean) => boolean) => setEscolha(fn(aTocar))
  const total = itens.length

  const ir = useCallback((passo: number) => setAtual((i) => (i + passo + total) % total), [total])

  useEffect(() => {
    if (!aTocar || total < 2) return
    const t = window.setInterval(() => ir(1), Math.max(2, intervalo) * 1000)
    return () => window.clearInterval(t)
  }, [aTocar, intervalo, total, ir])

  return (
    <section
      className={`hero-carrossel ajuste-${ajuste}`}
      aria-roledescription="carrossel"
      aria-label={t.media.carrossel}
    >
      <div className="hero-carrossel-janela" aria-live={aTocar ? 'off' : 'polite'}>
        {itens.map((d, i) => (
          <figure
            key={d.url + i}
            className={i === atual ? 'hero-diapositivo ativo' : 'hero-diapositivo'}
            role="group"
            aria-roledescription="diapositivo"
            aria-label={`${i + 1} de ${total}`}
            aria-hidden={i !== atual}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={d.url} alt={d.alt} loading={i === 0 ? 'eager' : 'lazy'} />
            {d.legenda && <figcaption>{d.legenda}</figcaption>}
          </figure>
        ))}
      </div>
      {total > 1 && (
        <div className="hero-carrossel-ctl">
          <span className="hero-carrossel-n" aria-hidden="true">
            {atual + 1} / {total}
          </span>
          <button type="button" onClick={() => ir(-1)} title={t.media.anterior}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M15 5l-7 7 7 7" fill="none" />
            </svg>
            <span className="sr">{t.media.anterior}</span>
          </button>
          <button
            type="button"
            onClick={() => setATocar((v) => !v)}
            aria-pressed={!aTocar}
            title={aTocar ? t.media.pausarCarrossel : t.media.retomarCarrossel}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              {aTocar ? <path d="M8 5v14M16 5v14" /> : <path d="M8 5l11 7-11 7z" />}
            </svg>
            <span className="sr">{aTocar ? t.media.pausarCarrossel : t.media.retomarCarrossel}</span>
          </button>
          <button type="button" onClick={() => ir(1)} title={t.media.seguinte}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M9 5l7 7-7 7" fill="none" />
            </svg>
            <span className="sr">{t.media.seguinte}</span>
          </button>
        </div>
      )}
    </section>
  )
}
