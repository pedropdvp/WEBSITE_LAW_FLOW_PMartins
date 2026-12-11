'use client'

import { useEffect } from 'react'

/**
 * Marca em <html> a classe `rolado` quando a página passa o primeiro ecrã
 * (altura da janela, menos a barra do topo). Usada pela barra do topo (volta a
 * ficar opaca, Definições › Cabeçalho › Transparência) e pelo vídeo de fundo
 * (véu de por trás do texto). Sem JavaScript, o CSS trata a página como já
 * rolada: barra opaca e véu forte, o caso legível.
 */
export function Rolagem() {
  useEffect(() => {
    const raiz = document.documentElement
    raiz.classList.add('com-rolagem')
    let pedido = 0
    const medir = () => {
      pedido = 0
      const barra = parseFloat(getComputedStyle(raiz).getPropertyValue('--header-h')) || 76
      raiz.classList.toggle('rolado', window.scrollY > window.innerHeight - barra * 1.5)
    }
    const agendar = () => {
      if (!pedido) pedido = requestAnimationFrame(medir)
    }
    medir()
    window.addEventListener('scroll', agendar, { passive: true })
    window.addEventListener('resize', agendar)
    return () => {
      window.removeEventListener('scroll', agendar)
      window.removeEventListener('resize', agendar)
      if (pedido) cancelAnimationFrame(pedido)
      raiz.classList.remove('com-rolagem', 'rolado')
    }
  }, [])
  return null
}
