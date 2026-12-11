'use client'

import React, { useEffect, useRef, useState } from 'react'
import { useTextos } from '@/components/site/Lingua'

/**
 * Vídeo do destaque da página Início: arranca sozinho, sem som (condição dos
 * navegadores para reprodução automática), em ciclo, e ocupa todo o espaço do
 * destaque. O botão de pausa fica sempre visível (WCAG 2.2.2).
 */
export function HeroVideo({ src, poster, alt }: { src: string; poster?: string; alt: string }) {
  const t = useTextos()
  const ref = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(true)

  // O atributo autoPlay pode ser ignorado quando o vídeo entra depois da
  // hidratação; esta chamada garante o arranque.
  useEffect(() => {
    ref.current?.play().catch(() => setPlaying(false))
  }, [src])

  const toggle = () => {
    const v = ref.current
    if (!v) return
    if (v.paused) v.play().catch(() => undefined)
    else v.pause()
  }

  return (
    <div className="hero-video">
      <video
        ref={ref}
        src={src}
        poster={poster}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        aria-label={alt}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      <button
        type="button"
        className="hero-video-btn"
        onClick={toggle}
        aria-pressed={!playing}
        title={playing ? t.media.pausarVideo : t.media.reproduzirVideo}
      >
        {playing ? (
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M8 5v14M16 5v14" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M8 5l11 7-11 7z" />
          </svg>
        )}
        <span className="sr">{playing ? t.media.pausarVideo : t.media.reproduzirVideo}</span>
      </button>
    </div>
  )
}
