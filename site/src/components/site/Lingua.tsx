'use client'

import { usePathname } from 'next/navigation'
import React, { createContext, useCallback, useContext } from 'react'

import { fmt, TEXTOS, type Textos } from '@/i18n/site'
import { caminhoNaLingua, LINGUA_BASE, lerCaminho, type LinguaSite, type MapaSlugs } from '@/lib/rotas'

type Valor = { lingua: LinguaSite; mapa: MapaSlugs; textos: Textos; escritorio: string }
const Contexto = createContext<Valor>({ lingua: LINGUA_BASE, mapa: {}, textos: TEXTOS[LINGUA_BASE], escritorio: '' })

/**
 * Língua da página, slugs traduzidos e textos fixos (com o que o escritório
 * alterou no back-office), para os componentes do navegador.
 */
export function LinguaProvider({ children, ...valor }: Valor & { children: React.ReactNode }) {
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>
}

export const useLingua = () => useContext(Contexto).lingua

/** Textos fixos da língua da página (lib/textos.ts no servidor). */
export const useTextos = () => useContext(Contexto).textos

/** fmt com {escritorio} já preenchido. */
export function useFmt() {
  const { escritorio } = useContext(Contexto)
  return useCallback((texto: string, vars: Record<string, string | number | null | undefined> = {}) => fmt(texto, { escritorio, ...vars }), [escritorio])
}

/** Converte um caminho interno (/areas-de-pratica/…) no endereço da língua da página (/en/practice-areas/…). */
export function useCaminho() {
  const { lingua, mapa } = useContext(Contexto)
  return useCallback((href: string) => caminhoNaLingua(href, lingua, mapa), [lingua, mapa])
}

/**
 * Endereço da página atual, na língua da página (/en/team). No servidor, num
 * pedido reescrito pelo proxy, usePathname() dá o caminho interno (/equipa) e
 * no navegador o endereço real (/en/team): normalizar os dois evita diferenças
 * entre o HTML do servidor e o do navegador (aria-current dos menus).
 */
export function usePaginaAtual() {
  const pathname = usePathname()
  const caminho = useCaminho()
  return caminho(lerCaminho(pathname).interno)
}

/** A ligação (caminho interno ou do back-office) leva à página atual ou a uma página dentro dela? */
export function useEhAtual() {
  const pagina = usePaginaAtual()
  const caminho = useCaminho()
  return useCallback(
    (link: string) => {
      const destino = caminho(link)
      return destino === caminho('/') ? pagina === destino : pagina === destino || pagina.startsWith(`${destino}/`)
    },
    [pagina, caminho],
  )
}
