/**
 * Cores do título e do subtítulo do destaque da página Início (Início › Destaque › Cores do título e do
 * subtítulo): uma por modo. O que ficar vazio não muda: vale a cor do design.
 */
import { HEX } from './contrast'

export type CoresDestaque = {
  tituloCorClaro?: string | null
  tituloCorEscuro?: string | null
  subtituloCorClaro?: string | null
  subtituloCorEscuro?: string | null
}

const VARIAVEIS: [keyof CoresDestaque, string][] = [
  ['tituloCorClaro', '--hero-titulo-claro'],
  ['tituloCorEscuro', '--hero-titulo-escuro'],
  ['subtituloCorClaro', '--hero-subtitulo-claro'],
  ['subtituloCorEscuro', '--hero-subtitulo-escuro'],
]

/** Variáveis CSS da secção do destaque; só as cores escolhidas (e válidas) saem. */
export function varsCoresDestaque(c: CoresDestaque | null | undefined): Record<string, string> {
  const out: Record<string, string> = {}
  for (const [chave, variavel] of VARIAVEIS) {
    const valor = c?.[chave]
    if (typeof valor === 'string' && HEX.test(valor)) out[variavel] = valor
  }
  return out
}
