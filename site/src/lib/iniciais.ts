/** Iniciais para o avatar: só letras, da primeira e da última palavra ("Pedro Varela Pinto" → "PP"). */
export function iniciais(nome: string): string {
  const palavras = nome
    .replace(/[^\p{L}\s]/gu, ' ')
    .split(/\s+/)
    .filter(Boolean)
  const escolhidas = palavras.length > 1 ? [palavras[0], palavras[palavras.length - 1]] : palavras
  return escolhidas.map((p) => p[0]).join('').toUpperCase() || '?'
}
