/**
 * Entradas dos menus do topo e do rodapé. Editam-se em Menus (quadro
 * "Menu do site" de cada página); por baixo continuam a ser registos da
 * coleção Links (texto, ordem, visível, menus, histórico de versões), que a
 * lista Definições > Links já não mostra (pedido de 04-11-2026).
 */
import { MENUS_COM_AGENDAMENTO } from './paginas-fixas'

export const MENUS = MENUS_COM_AGENDAMENTO

/** Caminho sem barra final, sem ? nem #: "/equipa/" e "/equipa#x" são o mesmo destino que "/equipa". */
export function caminhoDe(endereco: string | null | undefined): string {
  const e = (endereco ?? '').trim().split(/[?#]/)[0]
  return e.replace(/\/+$/, '') || (e.startsWith('/') ? '/' : e)
}

export const mesmoDestino = (a: string | null | undefined, b: string | null | undefined) => caminhoDe(a) === caminhoDe(b)

export const temMenu = (locais: readonly string[] | null | undefined) => (locais ?? []).some((l) => MENUS.includes(l))

/** Estado de uma entrada de menu, como o quadro "Menu do site" a mostra e grava. */
export type EntradaMenu = {
  rotulo: string
  visivel: boolean
  topo: boolean
  rodape: boolean
  ordem: number
}

/**
 * O destino dos Links é traduzível (Fase 1 das línguas), mas o de uma entrada
 * de menu é o mesmo em todas: lê-se o português e, sem ele, o de qualquer
 * língua (entradas gravadas só noutra língua antes da correção de 26-11-2026).
 * Aceita o valor lido numa língua (texto) ou com locale «all» ({ pt, en, … }).
 */
export function destinoDe(endereco: unknown): string {
  if (typeof endereco === 'string') return endereco
  if (!endereco || typeof endereco !== 'object') return ''
  const v = endereco as Record<string, unknown>
  const pt = typeof v.pt === 'string' && v.pt.trim() ? v.pt : ''
  return pt || (Object.values(v).find((x) => typeof x === 'string' && x.trim()) as string | undefined) || ''
}

/** Texto de uma entrada na língua pedida; sem ele, o português; sem este, o de qualquer língua. */
export function textoNaLingua(rotulo: unknown, lingua: string): string {
  if (typeof rotulo === 'string') return rotulo
  if (!rotulo || typeof rotulo !== 'object') return ''
  const v = rotulo as Record<string, unknown>
  const ok = (x: unknown) => (typeof x === 'string' && x.trim() ? x : '')
  return ok(v[lingua]) || ok(v.pt) || (Object.values(v).map(ok).find(Boolean) ?? '')
}

/** Tem o destino em português? (As entradas gravadas só noutra língua não têm.) */
export const temDestinoPT = (endereco: unknown) =>
  typeof endereco === 'string' ? Boolean(endereco.trim()) : Boolean(endereco && typeof (endereco as Record<string, unknown>).pt === 'string' && ((endereco as Record<string, string>).pt ?? '').trim())
