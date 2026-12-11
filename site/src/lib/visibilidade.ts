/**
 * «Visível no site» de cada menu do back-office (pedido de 10-11-2026). Uma
 * página escondida não abre (404) e sai dos menus, da pesquisa e do sitemap.
 * Nas secções com fichas (Equipa, Áreas de prática, Artigos), esconde também
 * as fichas (/equipa/…, /areas-de-pratica/…, /artigos/…).
 *
 * O que se esconde vem da base de dados (getEscondidos, em site-data.ts); aqui
 * só as regras, sem dependências do Payload, para se poderem testar à parte.
 */

/** Páginas com fichas por baixo: escondê-las esconde também o que está debaixo do endereço. */
export const SECCOES_COM_FICHAS = ['equipa', 'areas-de-pratica', 'artigos', 'agendamento', 'contactos'] as const

export type Escondidos = { prefixos: string[]; exatos: string[] }

export const NADA_ESCONDIDO: Escondidos = { prefixos: [], exatos: [] }

/** Caminho limpo: sem domínio, ? nem #, sem barra final (exceto "/"). */
export function caminhoLimpo(endereco: string | null | undefined): string | null {
  const e = (endereco ?? '').trim()
  if (!e.startsWith('/') || e.startsWith('//')) return null
  const c = e.split('#')[0].split('?')[0].replace(/\/+$/, '')
  return c || '/'
}

/** As páginas escondidas (slugs com «Visível» desligado) em caminhos a esconder. */
export function escondidosDe(slugs: readonly string[], contactosEscondido = false): Escondidos {
  const prefixos = new Set<string>()
  const exatos = new Set<string>()
  for (const s of slugs) {
    if ((SECCOES_COM_FICHAS as readonly string[]).includes(s)) prefixos.add(`/${s}`)
    else exatos.add(`/${s}`)
  }
  if (contactosEscondido) prefixos.add('/contactos')
  return { prefixos: [...prefixos], exatos: [...exatos] }
}

/** Um endereço do site está escondido? Endereços externos nunca estão. */
export function caminhoEscondido(endereco: string | null | undefined, e: Escondidos): boolean {
  const c = caminhoLimpo(endereco)
  if (!c) return false
  if (e.exatos.includes(c)) return true
  return e.prefixos.some((p) => c === p || c.startsWith(`${p}/`))
}
