import type { Payload, SanitizedPermissions } from 'payload'

/** Número de rascunhos por aprovar, ou null para quem não pode ver Definições > Rascunhos. */
export async function rascunhosPendentes(payload: Payload, permissions: SanitizedPermissions | undefined): Promise<number | null> {
  if (!permissions?.collections?.rascunhos?.read) return null
  const { totalDocs } = await payload.count({ collection: 'rascunhos', where: { estado: { equals: 'pendente' } }, overrideAccess: true })
  return totalDocs
}

/** Texto do estado (a cor nunca é o único sinal: WCAG 1.4.1). */
export const textoPendentes = (n: number) => (n === 0 ? 'Nada por aprovar' : n === 1 ? '1 por aprovar' : `${n} por aprovar`)

/**
 * Definições › Traduções: o Sócio vê quantas traduções esperam o OK dele (automáticas ou revistas);
 * o Assistente e o Advogado, quantas traduções automáticas estão por rever. null = sem acesso.
 */
export async function traducoesPendentes(payload: Payload, permissions: SanitizedPermissions | undefined, socio: boolean): Promise<number | null> {
  if (!(permissions?.collections as Record<string, { read?: boolean }> | undefined)?.traducoes?.read) return null
  const estados = socio ? ['automatica', 'revista'] : ['automatica']
  const { totalDocs } = await payload.count({ collection: 'traducoes', where: { estado: { in: estados } }, overrideAccess: true })
  return totalDocs
}

export const textoTraducoes = (n: number, socio: boolean) =>
  n === 0 ? (socio ? 'Nada por aprovar' : 'Nada por rever') : `${n} ${socio ? 'por aprovar' : 'por rever'}`
