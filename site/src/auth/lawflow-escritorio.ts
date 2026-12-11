import type { Payload } from 'payload'

import { lerPlataforma } from '@/access/modulos'

/**
 * O escritório do LexVision a que este website está ligado (plano CRM/ERP, fase 4):
 * Plataforma > Plano e funcionalidades > Escritório no LawFlow, que só o Administrador
 * da plataforma altera. Nunca deduzido do pedido (LexVision §13). Sem escritório ligado,
 * o «Entrar com LawFlow» não aparece e as sessões LawFlow são recusadas.
 *
 * Lido no máximo de 15 em 15 segundos (a gravação do global esquece-o logo).
 */
export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

const TTL_MS = 15_000
let cache: { at: number; value: string | null } | null = null

/** O identificador limpo (minúsculas), ou null quando falta ou não é um UUID. */
export function normalizarEscritorio(valor: unknown): string | null {
  const texto = typeof valor === 'string' ? valor.trim().toLowerCase() : ''
  return UUID.test(texto) ? texto : null
}

export async function lawflowEscritorio(payload: Payload): Promise<string | null> {
  if (cache && Date.now() - cache.at < TTL_MS) return cache.value
  const plataforma = (await lerPlataforma(payload)) as { lawflowEscritorio?: string | null }
  const value = normalizarEscritorio(plataforma.lawflowEscritorio)
  cache = { at: Date.now(), value }
  return value
}

export function esquecerLawflowEscritorio(): void {
  cache = null
}
