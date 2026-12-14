/** Definições › Redirecionamentos: endereços antigos para novos (ex.: a migração do WordPress). */
import { ehCaminhoInterno } from './caminho'

export type Redirecionamento = { de?: string | null; para?: string | null; tipo?: string | null }

/** '/pagina/' e '/pagina' são o mesmo endereço. */
const semBarraFinal = (c: string) => c.replace(/(?<=.)\/+$/, '')

export function redirecionamentoDe(lista: readonly Redirecionamento[], caminho: string): { para: string; estado: 301 | 302 } | null {
  const pedido = semBarraFinal(caminho)
  const r = lista.find((x) => x.de && semBarraFinal(x.de.trim()) === pedido)
  const para = r?.para?.trim()
  // Só dentro do site, e nunca para o próprio endereço (ciclo).
  if (!r || !ehCaminhoInterno(para) || semBarraFinal(para.replace(/[?#].*$/, '')) === pedido) return null
  return { para, estado: r.tipo === '302' ? 302 : 301 }
}
