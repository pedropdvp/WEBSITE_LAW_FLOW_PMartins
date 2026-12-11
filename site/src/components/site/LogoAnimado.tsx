'use client'

import Link from '@/components/site/Link'
import React, { useEffect, useRef, useState } from 'react'

import type { FonteLogo } from '@/lib/logotipo'
import { useTextos } from '@/components/site/Lingua'

/**
 * Placa do logotipo em vídeo: proporção e fundo da versão do topo
 * (logotipo-animado-topo.mp4, 440 × 120 px, fundo #131313). Um vídeo
 * com outra proporção fica centrado na placa, sem cortes. A versão do
 * modo claro assenta diretamente na barra branca, sem placa escura.
 */
const PLACA = { w: 440, h: 120 }
const FUNDO_ESCURO = '#131313'

/** Movimento automático acima disto precisa de pausa (WCAG 2.2.2). */
const LIMITE_SEM_PAUSA = 5

type Props = {
  href: string
  rotulo: string
  /** Denominação, mostrada quando não há logotipo. */
  nome: string
  claro: FonteLogo | null
  escuro: FonteLogo | null
  /** Segundos que a animação de um vídeo deve durar; null = velocidade normal. */
  duracao: number | null
  emLoop: boolean
  onClick?: () => void
}

type PlacaProps = {
  modo: 'escuro' | 'claro'
  /** Há duas versões: a placa só aparece no seu modo (regras em styles.css). */
  duas: boolean
  placaRef: React.Ref<HTMLSpanElement>
  fonte: FonteLogo
  /** Logotipo em imagem mostrado sem JavaScript, no lugar de um vídeo. */
  semJs?: FonteLogo | null
  onPlay: () => void
  onStop: () => void
}

/** Uma placa com o logotipo de um modo (ou de ambos, quando só há uma versão). */
function Placa({ modo, duas, placaRef, fonte, semJs, onPlay, onStop }: PlacaProps) {
  const classe = ['logo-anim', duas ? `so-${modo}` : '', fonte.tipo === 'imagem' ? 'e-imagem' : '']
    .filter(Boolean)
    .join(' ')
  if (fonte.tipo === 'imagem') {
    return (
      <span ref={placaRef} className={classe}>
        {/* O ficheiro oficial tal como foi entregue (um GIF anima por si). */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={fonte.url} alt={fonte.alt} width={fonte.width} height={fonte.height} />
      </span>
    )
  }
  return (
    <span
      ref={placaRef}
      className={classe}
      style={{ aspectRatio: `${PLACA.w} / ${PLACA.h}`, background: modo === 'escuro' ? FUNDO_ESCURO : 'transparent' }}
    >
      <video
        src={fonte.url}
        muted
        playsInline
        // Com duas versões, só a do tema atual é descarregada (o efeito pede-a).
        preload={duas ? 'none' : 'auto'}
        aria-hidden="true"
        tabIndex={-1}
        onPlay={onPlay}
        onPause={onStop}
        onEnded={onStop}
      />
      {semJs && (
        // Sem JavaScript o vídeo não arranca: mostra-se o logotipo em imagem, se houver.
        <noscript>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={semJs.url} alt={semJs.alt} />
        </noscript>
      )}
    </span>
  )
}

/** A placa está à vista (a do outro modo fica com display: none). */
const visivel = (el: HTMLElement | null) => Boolean(el && el.getClientRects().length > 0)

/**
 * Logotipo da barra do topo e do menu lateral (Menus > Início → Cabeçalho), com
 * uma versão para o modo claro e outra para o modo escuro. Cada versão pode ser
 * uma imagem (PNG, JPG, WebP ou GIF, servida tal como foi entregue) ou um vídeo.
 *
 * Só imagens: duas <img> e o CSS mostra a do tema; sem versão para o modo escuro,
 * a do modo claro assenta numa placa branca no tema escuro.
 *
 * Com vídeo: anima ao abrir o site e fica no último fotograma, ou repete com
 * "Em loop". A duração escolhida acelera ou abranda a reprodução, sem alterar o
 * ficheiro. Com "reduzir movimento" ativo, ou se o navegador recusar a reprodução,
 * mostra logo o último fotograma. Com duas versões, só a do tema atual é
 * descarregada e tocada; ao trocar de tema, a outra aparece já no último
 * fotograma (ou em loop), sem repetir a animação.
 */
export function LogoAnimado({ href, rotulo, nome, claro, escuro, duracao, emLoop, onClick }: Props) {
  const temVideo = claro?.tipo === 'video' || escuro?.tipo === 'video'
  if (!claro && !escuro) {
    return (
      <Link className="logo" href={href} aria-label={rotulo} onClick={onClick}>
        <span>{nome}</span>
      </Link>
    )
  }
  if (!temVideo) return <LogoImagem href={href} rotulo={rotulo} claro={claro} escuro={escuro} onClick={onClick} />
  return (
    <LogoComVideo href={href} rotulo={rotulo} claro={claro} escuro={escuro} duracao={duracao} emLoop={emLoop} onClick={onClick} />
  )
}

function LogoImagem({ href, rotulo, claro, escuro, onClick }: Pick<Props, 'href' | 'rotulo' | 'claro' | 'escuro' | 'onClick'>) {
  const principal = (claro ?? escuro) as FonteLogo
  const invertido = claro && escuro && escuro.url !== claro.url ? escuro : null
  return (
    <Link className={invertido ? 'logo tem-escuro' : 'logo'} href={href} aria-label={rotulo} onClick={onClick}>
      {/* Os logotipos são servidos tal como foram entregues, sem transformações.
        Com a versão do modo escuro, o tema escuro troca de imagem e dispensa a placa branca. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="logo-claro" src={principal.url} alt={principal.alt} width={principal.width} height={principal.height} />
      {invertido && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          className="logo-escuro"
          src={invertido.url}
          alt={invertido.alt}
          width={invertido.width}
          height={invertido.height}
          loading="lazy"
        />
      )}
    </Link>
  )
}

function LogoComVideo({ href, rotulo, claro, escuro, duracao, emLoop, onClick }: Omit<Props, 'nome'>) {
  const t = useTextos()
  // Uma só versão serve os dois modos.
  const fonteEscuro = (escuro ?? claro) as FonteLogo
  const fonteClaro = claro ?? escuro
  const duas = Boolean(fonteClaro && fonteClaro.url !== fonteEscuro.url)
  const placaEscuro = useRef<HTMLSpanElement>(null)
  const placaClaro = useRef<HTMLSpanElement>(null)
  const atual = useRef<HTMLVideoElement | null>(null)
  // Botão de pausa só quando a animação dura mais de 5 s ou está em loop.
  const [precisaPausa, setPrecisaPausa] = useState(false)
  const [aTocar, setATocar] = useState(false)

  useEffect(() => {
    const reduzir = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const limpar: Array<() => void> = []

    const quandoPronto = (v: HTMLVideoElement, fn: () => void) => {
      if (v.readyState >= 1) fn()
      else {
        v.addEventListener('loadedmetadata', fn, { once: true })
        limpar.push(() => v.removeEventListener('loadedmetadata', fn))
        if (v.preload === 'none') {
          v.preload = 'auto'
          v.load()
        }
      }
    }
    const irParaFim = (v: HTMLVideoElement) => {
      v.pause()
      if (Number.isFinite(v.duration)) v.currentTime = Math.max(0, v.duration - 0.05)
    }
    const preparar = (v: HTMLVideoElement) => {
      const ritmo =
        duracao && Number.isFinite(v.duration)
          ? Math.min(8, Math.max(0.25, v.duration / duracao))
          : 1
      v.defaultPlaybackRate = ritmo
      v.playbackRate = ritmo
      v.loop = emLoop
      setPrecisaPausa(emLoop || v.duration / ritmo > LIMITE_SEM_PAUSA)
      v.play().catch(() => irParaFim(v))
    }

    // O vídeo da placa à vista (null se essa versão for uma imagem).
    const escolher = () => {
      const placa = duas && visivel(placaClaro.current) ? placaClaro.current : placaEscuro.current
      return placa?.querySelector('video') ?? null
    }

    const primeiro = escolher()
    atual.current = primeiro
    if (primeiro) quandoPronto(primeiro, () => (reduzir ? irParaFim(primeiro) : preparar(primeiro)))

    if (duas) {
      // Troca de tema (botão claro/escuro ou definição do sistema).
      const aoMudarTema = () => {
        const novo = escolher()
        const antigo = atual.current
        if (novo === antigo) return
        // O anterior pode ainda estar a animar: a animação já foi vista, o novo fica no fim.
        const aindaAnimava = Boolean(antigo && !antigo.paused)
        antigo?.pause()
        atual.current = novo
        if (!novo) {
          setPrecisaPausa(false)
          return
        }
        quandoPronto(novo, () => (emLoop && !reduzir && aindaAnimava ? preparar(novo) : irParaFim(novo)))
      }
      const observador = new MutationObserver(aoMudarTema)
      observador.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
      const sistema = window.matchMedia('(prefers-color-scheme: dark)')
      sistema.addEventListener('change', aoMudarTema)
      limpar.push(() => {
        observador.disconnect()
        sistema.removeEventListener('change', aoMudarTema)
      })
    }

    return () => limpar.forEach((f) => f())
  }, [fonteEscuro.url, fonteClaro?.url, duas, duracao, emLoop])

  const alternar = () => {
    const v = atual.current
    if (!v) return
    if (v.paused) v.play().catch(() => undefined)
    else v.pause()
  }

  // Sem loop, quando a animação acaba já não há movimento: o botão sai.
  const mostrarBotao = precisaPausa && (emLoop || aTocar)
  const aTocarSim = () => setATocar(true)
  const aTocarNao = () => setATocar(false)
  const imagem = [claro, escuro].find((f) => f?.tipo === 'imagem') ?? null

  return (
    <span className="logo-topo">
      <Link className="logo logo-animado" href={href} aria-label={rotulo} onClick={onClick}>
        <Placa
          modo={escuro ? 'escuro' : 'claro'}
          duas={duas}
          placaRef={placaEscuro}
          fonte={fonteEscuro}
          semJs={imagem}
          onPlay={aTocarSim}
          onStop={aTocarNao}
        />
        {duas && fonteClaro && (
          <Placa
            modo="claro"
            duas
            placaRef={placaClaro}
            fonte={fonteClaro}
            semJs={imagem}
            onPlay={aTocarSim}
            onStop={aTocarNao}
          />
        )}
      </Link>
      {mostrarBotao && (
        <button type="button" className="logo-pausa" onClick={alternar} aria-pressed={!aTocar}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            {aTocar ? <path d="M8 5v14M16 5v14" /> : <path d="M8 5l11 7-11 7z" />}
          </svg>
          <span className="sr">
            {aTocar ? t.media.pausarLogo : t.media.retomarLogo}
          </span>
        </button>
      )}
    </span>
  )
}
