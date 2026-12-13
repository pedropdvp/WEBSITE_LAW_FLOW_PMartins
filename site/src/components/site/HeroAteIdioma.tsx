'use client'

import { useEffect, useRef } from 'react'

/**
 * Prolonga a imagem do destaque até à borda direita do botão de idioma do
 * cabeçalho. Com muitas entradas no menu, as ferramentas do cabeçalho passam a
 * largura do conteúdo, por isso a medida só se conhece no navegador; sem este
 * código a imagem acaba onde acaba o conteúdo.
 */
export function HeroAteIdioma() {
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const grelha = ref.current?.parentElement
    const ferramentas = document.querySelector('.hdr-tools')
    if (!grelha || !ferramentas) return

    const medir = () => {
      const alvo = ferramentas.querySelector('.langbtn') ?? ferramentas.lastElementChild
      if (!alvo) return
      const fimDoConteudo = grelha.getBoundingClientRect().right - parseFloat(getComputedStyle(grelha).paddingRight)
      // Nunca para lá da janela: evitaria uma barra de deslocamento horizontal.
      const fim = Math.min(alvo.getBoundingClientRect().right, document.documentElement.clientWidth - 16)
      grelha.style.setProperty('--hero-sangria', `${Math.max(0, fim - fimDoConteudo)}px`)
    }

    const observador = new ResizeObserver(medir)
    observador.observe(grelha)
    observador.observe(ferramentas)
    const menu = document.querySelector('.hdr .nav')
    if (menu) observador.observe(menu)
    window.addEventListener('resize', medir)
    void document.fonts.ready.then(medir)
    medir()
    return () => {
      observador.disconnect()
      window.removeEventListener('resize', medir)
    }
  }, [])

  return <span ref={ref} hidden />
}
