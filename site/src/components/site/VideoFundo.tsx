'use client'

import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { useTextos } from '@/components/site/Lingua'

/** Lê uma media query no navegador e segue as mudanças; no servidor responde `false`. */
function useMedia(consulta: string): boolean {
  return useSyncExternalStore(
    (avisar) => {
      const m = window.matchMedia(consulta)
      m.addEventListener('change', avisar)
      return () => m.removeEventListener('change', avisar)
    },
    () => window.matchMedia(consulta).matches,
    () => false,
  )
}

/**
 * Vídeo por trás de todas as páginas (Definições › Fundo › Vídeo). Fica fixo
 * enquanto a página desce. O véu tem dois valores: o do primeiro ecrã (vídeo
 * com força, por trás da barra e do título) e o de por trás do texto, que entra
 * quando a página passa o primeiro ecrã (classe `rolado` em <html>, posta pelo
 * Rolagem.tsx). Sem JavaScript fica o véu de por trás do texto, o caso seguro.
 *
 * A capa aparece enquanto o vídeo carrega, em pausa, para quem pediu menos
 * movimento (o vídeo nem arranca) e no telemóvel (salvo «também no telemóvel»):
 * aí o <video> nem chega a existir, para não gastar dados.
 * O botão de pausa está sempre visível (WCAG 2.2.2).
 */
export function VideoFundo({
  src,
  capa,
  posicao,
  veu,
  veuTopo,
  noTelemovel,
}: {
  src: string
  capa: { url: string; alt: string }
  posicao: string
  veu: number
  veuTopo: number
  noTelemovel: boolean
}) {
  const t = useTextos()
  const ref = useRef<HTMLVideoElement>(null)
  // Só se decide no navegador (largura do ecrã e preferência de movimento): o servidor desenha a capa.
  const noNavegador = useSyncExternalStore(
    () => () => undefined,
    () => true,
    () => false,
  )
  const menosMovimento = useMedia('(prefers-reduced-motion: reduce)')
  const telemovel = useMedia('(max-width: 767px)')
  const mostrarVideo = noNavegador && !menosMovimento && (noTelemovel || !telemovel)
  const [aTocar, setATocar] = useState(false)

  useEffect(() => {
    if (mostrarVideo) ref.current?.play().catch(() => setATocar(false))
  }, [mostrarVideo, src])

  const alternar = () => {
    const v = ref.current
    if (!v) return
    if (v.paused) v.play().catch(() => undefined)
    else v.pause()
  }

  return (
    <>
      <div
        className="site-fundo site-fundo-video"
        aria-hidden="true"
        style={{ '--site-veu': String(veu), '--site-veu-topo': String(veuTopo) } as React.CSSProperties}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- capa decorativa, já em WebP (tamanho «largo» do Media) */}
        <img src={capa.url} alt="" decoding="async" fetchPriority="high" style={{ objectPosition: posicao }} />
        {mostrarVideo && (
          <video
            ref={ref}
            src={src}
            poster={capa.url}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            style={{ objectPosition: posicao }}
            onPlay={() => setATocar(true)}
            onPause={() => setATocar(false)}
          />
        )}
      </div>
      {mostrarVideo && (
        <button
          type="button"
          className="site-fundo-pausa"
          onClick={alternar}
          aria-pressed={!aTocar}
          title={aTocar ? t.media.pausarFundo : t.media.reproduzirFundo}
        >
          {aTocar ? (
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M8 5v14M16 5v14" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M8 5l11 7-11 7z" />
            </svg>
          )}
          <span className="sr">{aTocar ? t.media.pausarFundo : t.media.reproduzirFundo}</span>
        </button>
      )}
    </>
  )
}
