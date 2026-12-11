'use client'

import { useEffect, useRef } from 'react'

/**
 * Quando o menu do topo não cabe no cabeçalho (ecrãs de 1280 a ~1500 px, mais
 * entradas no menu, ou línguas com textos mais longos, como o francês e o
 * espanhol), tenta por esta ordem:
 *   1. barra normal;
 *   2. barra apertada (menos espaço entre entradas, letra um pouco menor);
 *   3. barra com os textos longos em duas linhas («Articles et / publications»);
 *   4. só então o botão ☰, como num tablet,
 * em vez de sair da página e criar deslocação horizontal. Mede de novo a cada
 * mudança de tamanho; sem JavaScript fica o comportamento só com CSS.
 */
const PASSOS = ['hdr-aperto', 'hdr-aperto-2', 'hdr-compacto'] as const

export function CabecalhoCompacto() {
  const marca = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const hdr = marca.current?.closest<HTMLElement>('.hdr')
    const linha = hdr?.querySelector<HTMLElement>('.hdr-in')
    if (!hdr || !linha) return
    // Conta o que sai do ecrã (a pesquisa e o idioma podem ocupar a margem lateral do cabeçalho).
    const cabe = () => linha.getBoundingClientRect().left + linha.scrollWidth <= document.documentElement.clientWidth
    const medir = () => {
      // Mede com o menu visível; tirar e repor as classes na mesma tarefa não chega a ser pintado.
      hdr.classList.remove(...PASSOS)
      for (const passo of PASSOS) {
        if (cabe()) return
        hdr.classList.add(passo)
      }
    }
    medir()
    const ro = new ResizeObserver(medir)
    ro.observe(linha)
    // As fontes alteram a largura do menu quando acabam de carregar.
    void document.fonts?.ready.then(medir)
    return () => ro.disconnect()
  }, [])

  return <span ref={marca} hidden />
}
