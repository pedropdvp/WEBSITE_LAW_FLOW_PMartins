import { redirect } from 'next/navigation'
import type { Payload } from 'payload'

import { lerPlataforma } from '@/access/modulos'
import { isAdmin } from '@/access/roles'
import { type ChaveModulo, podeUsar, type UtilizadorAcesso } from '@/lib/modulos'

/**
 * Nas páginas do back-office de uma funcionalidade (lista e edição): quem não
 * a tem atribuída volta ao Painel, com um aviso. O menu lateral já não mostra
 * a secção; isto cobre quem abre o endereço diretamente. As regras de acesso
 * (access/modulos.ts) já impedem gravar.
 */
export async function GuardaModulo({ payload, user, modulo }: { payload?: Payload; user?: unknown; modulo: ChaveModulo }) {
  if (!payload || !user || isAdmin(user)) return null
  if (podeUsar(user as UtilizadorAcesso, await lerPlataforma(payload), modulo)) return null
  redirect(`${payload.config.routes.admin}?sem-acesso=${encodeURIComponent(modulo)}`)
}
