'use client'

import { Source_Serif_4, Work_Sans } from 'next/font/google'
import React, { useEffect } from 'react'

// As mesmas fontes do site, servidas pelo próprio servidor (RGPD).
const serif = Source_Serif_4({ subsets: ['latin'], weight: ['400', '500', '600'], display: 'swap' })
const sans = Work_Sans({ subsets: ['latin'], weight: ['400', '500', '600'], display: 'swap' })

/** Marca o campo como alterado nesta edição (custom.scss mostra-o a branco no modo escuro). */
function marcarAlterado(e: Event) {
  const alvo = e.target as HTMLElement | null
  if (!alvo?.closest) return
  // Escolher uma opção de uma lista (react-select) não gera "input": conta o clique na opção.
  if (e.type === 'click' && !alvo.closest('.rs__option')) return
  alvo.closest('.field-type')?.setAttribute('data-wsb-alterado', '')
}

/**
 * Envolve todo o back-office (incluindo o ecrã de entrada) e aplica as fontes
 * do design system da Escritório Exemplo. As cores estão em app/(payload)/custom.scss.
 * Também marca os campos que se alteram, para o valor que já estava gravado
 * aparecer a cinzento até ser mudado.
 */
export function MarcaAdmin({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const tipos = ['input', 'change', 'click'] as const
    for (const t of tipos) document.addEventListener(t, marcarAlterado, true)
    return () => {
      for (const t of tipos) document.removeEventListener(t, marcarAlterado, true)
    }
  }, [])

  return (
    <>
      <style>{`:root{--font-body:${sans.style.fontFamily};--font-serif:${serif.style.fontFamily};}`}</style>
      {children}
    </>
  )
}
