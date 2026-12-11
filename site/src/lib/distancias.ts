import type { CSSProperties } from 'react'

/** Valor guardado no back-office → px, ou null quando é «Por defeito» (ou vazio). */
export function px(valor: string | null | undefined): string | null {
  if (valor == null || valor === '' || valor === 'padrao') return null
  const n = Number(valor)
  return Number.isFinite(n) && n >= 0 && n <= 400 ? `${n}px` : null
}

/**
 * Variáveis CSS das distâncias escolhidas: `{ migalhasParaTitulo: '8' }` → `{ '--d-migalhas-para-titulo': '8px' }`.
 * As «Por defeito» ficam de fora e o CSS usa a medida atual (var(--d-…, atual)).
 */
export function varsDistancias(d: Record<string, unknown> | null | undefined): CSSProperties {
  const out: Record<string, string> = {}
  for (const [k, v] of Object.entries(d ?? {})) {
    const valor = px(typeof v === 'string' ? v : null)
    if (valor) out[`--d-${k.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`)}`] = valor
  }
  return out as CSSProperties
}

/** Tamanho de letra escolhido → estilo em linha (entrelinha proporcional); «Por defeito» → nada. */
export function estiloTamanho(valor: string | null | undefined): CSSProperties | undefined {
  const tamanho = px(valor)
  return tamanho ? { fontSize: tamanho, lineHeight: 1.4 } : undefined
}
