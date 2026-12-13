/**
 * Letra do título e do subtítulo do destaque da página Início (Início ›
 * Destaque). O que ficar «Por defeito» não muda: vale o design e o Tema.
 */
import type { CSSProperties } from 'react'

import { px } from './distancias'
import { FONTES_TEXTO, FONTES_TITULOS } from './fontes'

/** Todas as fontes alojadas no site que servem para texto, sem repetidos. */
export const FONTES_DESTAQUE = [...FONTES_TITULOS, ...FONTES_TEXTO.filter((f) => !FONTES_TITULOS.some((t) => t.value === f.value))].map(
  (f) => ({ value: f.value as string, label: f.label.replace(' (inicial)', '') }),
)

export const ESPESSURAS = [
  { value: '400', label: 'Normal' },
  { value: '500', label: 'Média' },
  { value: '600', label: 'Negrito' },
]

type Escolha = { tamanho?: string | null; fonte?: string | null; espessura?: string | null; italico?: boolean | null }

/**
 * Estilo em linha do título ou do subtítulo. No telemóvel um tamanho grande é
 * reduzido até `telemovel` (ou à largura do ecrã), para as palavras caberem.
 */
export function estiloLetra(escolha: Escolha, { telemovel, entrelinha }: { telemovel: string; entrelinha: number }): CSSProperties | undefined {
  const estilo: CSSProperties = {}
  const tamanho = px(escolha.tamanho)
  if (tamanho) {
    estilo.fontSize = `min(${tamanho}, ${telemovel})`
    estilo.lineHeight = entrelinha
  }
  if (FONTES_DESTAQUE.some((f) => f.value === escolha.fonte)) estilo.fontFamily = `var(--fonte-${escolha.fonte})`
  if (ESPESSURAS.some((e) => e.value === escolha.espessura)) estilo.fontWeight = Number(escolha.espessura)
  if (escolha.italico) estilo.fontStyle = 'italic'
  return Object.keys(estilo).length ? estilo : undefined
}
