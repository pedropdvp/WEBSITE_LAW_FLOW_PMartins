/**
 * Fontes que o escritório pode escolher em Definições › Tema › Fontes. A lista
 * é fixa porque as fontes ficam alojadas no próprio site (next/font descarrega-as
 * na compilação; RGPD): cada uma está declarada em app/(frontend)/layout.tsx
 * com a variável CSS `--fonte-<valor>`. Acrescentar uma fonte = juntar aqui e lá.
 */

export const FONTES_TITULOS = [
  { value: 'source-serif-4', label: 'Source Serif 4 (inicial)' },
  { value: 'playfair-display', label: 'Playfair Display' },
  { value: 'lora', label: 'Lora' },
  { value: 'merriweather', label: 'Merriweather' },
  { value: 'eb-garamond', label: 'EB Garamond' },
  { value: 'cormorant-garamond', label: 'Cormorant Garamond' },
  { value: 'geist', label: 'Geist' },
  { value: 'newsreader', label: 'Newsreader (parecida com a Lyon Display)' },
] as const

export const FONTES_TEXTO = [
  { value: 'work-sans', label: 'Work Sans (inicial)' },
  { value: 'inter', label: 'Inter' },
  { value: 'source-sans-3', label: 'Source Sans 3' },
  { value: 'lato', label: 'Lato' },
  { value: 'open-sans', label: 'Open Sans' },
  { value: 'nunito-sans', label: 'Nunito Sans' },
  { value: 'geist', label: 'Geist' },
  { value: 'hanken-grotesk', label: "Hanken Grotesk (parecida com a Suisse Int'l)" },
] as const

/** Fonte das entradas do menu (topo e painel lateral). "texto" = a mesma do texto corrido. */
export const FONTES_MENU = [
  { value: 'texto', label: 'Igual ao texto (inicial)' },
  ...FONTES_TEXTO,
  // Monoespaçada: só para o menu (má para texto corrido).
  { value: 'roboto-mono', label: 'Roboto Mono (estilo etiqueta)' },
] as const

export type FonteTitulos = (typeof FONTES_TITULOS)[number]['value']
export type FonteTexto = (typeof FONTES_TEXTO)[number]['value']
export type FonteMenu = (typeof FONTES_MENU)[number]['value']

export const FONTE_TITULOS_INICIAL: FonteTitulos = 'source-serif-4'
export const FONTE_TEXTO_INICIAL: FonteTexto = 'work-sans'
export const FONTE_MENU_INICIAL: FonteMenu = 'texto'

/** CSS que liga as variáveis do site (--font-serif-next, --font-sans-next, --font-menu-next) às fontes escolhidas. */
export function fontesCSS(titulos?: string | null, texto?: string | null, menu?: string | null): string {
  const t = FONTES_TITULOS.some((f) => f.value === titulos) ? titulos : FONTE_TITULOS_INICIAL
  const c = FONTES_TEXTO.some((f) => f.value === texto) ? texto : FONTE_TEXTO_INICIAL
  const m = FONTES_MENU.some((f) => f.value === menu) ? menu : FONTE_MENU_INICIAL
  const varMenu = m === 'texto' ? 'var(--font-sans-next)' : `var(--fonte-${m})`
  return `:root{--font-serif-next:var(--fonte-${t});--font-sans-next:var(--fonte-${c});--font-menu-next:${varMenu};}`
}
