'use client'

import Link from '@/components/site/Link'
import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { useTextos } from '@/components/site/Lingua'

export type Noticia = { texto: string; link?: string | null }

/** Píxeis por segundo de cada velocidade escolhida no back-office. */
const PX_POR_SEGUNDO = { lenta: 40, normal: 70, rapida: 110 } as const
export type Velocidade = keyof typeof PX_POR_SEGUNDO

const MENOS_MOVIMENTO = '(prefers-reduced-motion: reduce)'
const subscreverMovimento = (aviso: () => void) => {
  const m = window.matchMedia(MENOS_MOVIMENTO)
  m.addEventListener('change', aviso)
  return () => m.removeEventListener('change', aviso)
}

function Itens({ noticias, copia }: { noticias: Noticia[]; copia?: boolean }) {
  const t = useTextos()
  return (
    <ul className="ticker-lista" aria-hidden={copia || undefined}>
      {noticias.map((n, i) => (
        <li key={i}>
          {n.link ? (
            n.link.startsWith('/') ? (
              <Link href={n.link} tabIndex={copia ? -1 : undefined}>
                {n.texto}
              </Link>
            ) : (
              <a
                href={n.link}
                target="_blank"
                rel="noopener noreferrer"
                tabIndex={copia ? -1 : undefined}
              >
                {n.texto}
                <span className="sr">{t.comum.novoSeparador}</span>
              </a>
            )
          ) : (
            n.texto
          )}
        </li>
      ))}
    </ul>
  )
}

/**
 * Barra de notícias visível em todas as páginas do site, a passar como um ticker de bolsa. As
 * notícias repetem-se numa segunda cópia escondida dos leitores de ecrã para
 * o movimento não ter falhas. Pára com o rato ou o foco do teclado sobre ela e
 * tem botão de pausa (WCAG 2.2.2). Com "reduzir movimento" fica parada, numa
 * só linha cortada com «…», e o botão ▶ põe-na a andar (pedido de 07-11-2026).
 * Cores e velocidade vêm do back-office (Página Início → Barra de notícias).
 */
export function TickerNoticias({
  noticias,
  corFundo,
  corTexto,
  velocidade,
}: {
  noticias: Noticia[]
  corFundo: string
  corTexto: string
  velocidade: Velocidade
}) {
  const t = useTextos()
  const faixa = useRef<HTMLDivElement>(null)
  // "Reduzir movimento" pedido pelo sistema do visitante (no servidor: não).
  const reduzido = useSyncExternalStore(subscreverMovimento, () => window.matchMedia(MENOS_MOVIMENTO).matches, () => false)
  // Escolha feita no botão; sem ela, anda, exceto com "reduzir movimento".
  const [escolha, setEscolha] = useState<'parado' | 'a-andar' | null>(null)
  const ativo = escolha ? escolha === 'a-andar' : !reduzido
  const rotulo = ativo ? t.media.pausarNoticias : reduzido && !escolha ? t.media.porNoticias : t.media.retomarNoticias

  // A duração de uma volta depende da largura do texto: mede-se e passa-se ao CSS.
  useEffect(() => {
    const el = faixa.current
    if (!el) return
    const medir = () => {
      const umaCopia = el.scrollWidth / 2
      el.style.setProperty(
        '--ticker-duracao',
        `${Math.max(8, umaCopia / PX_POR_SEGUNDO[velocidade])}s`,
      )
    }
    medir()
    const ro = new ResizeObserver(medir)
    ro.observe(el)
    return () => ro.disconnect()
  }, [noticias, velocidade])

  return (
    <section
      className={['ticker', ativo ? '' : 'pausado', reduzido && ativo ? 'a-andar' : ''].filter(Boolean).join(' ')}
      aria-label={t.media.noticias}
      style={{ '--ticker-fundo': corFundo, '--ticker-texto': corTexto } as React.CSSProperties}
    >
      <div className="wrap ticker-in">
        <div className="ticker-janela">
          <div className="ticker-faixa" ref={faixa}>
            <Itens noticias={noticias} />
            <Itens noticias={noticias} copia />
          </div>
        </div>
        <button
          type="button"
          className="ticker-pausa"
          onClick={() => setEscolha(ativo ? 'parado' : 'a-andar')}
          aria-pressed={!ativo}
          title={rotulo}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            {ativo ? <path d="M8 5v14M16 5v14" /> : <path d="M8 5l11 7-11 7z" />}
          </svg>
          <span className="sr">{rotulo}</span>
        </button>
      </div>
    </section>
  )
}
