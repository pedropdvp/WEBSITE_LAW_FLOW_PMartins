import { redirect } from 'next/navigation'
import type { Payload } from 'payload'

import { isAdmin } from '@/access/roles'

/**
 * Definições › Menu (lista das páginas): só o Administrador da plataforma
 * (pedido de 08-11-2026). Quem abre o endereço diretamente volta ao Painel. As
 * regras de acesso (collections/Paginas.ts) já impedem ler, criar e gravar.
 */
export async function GuardaMenu({ payload, user }: { payload?: Payload; user?: unknown }) {
  if (!payload || !user || isAdmin(user)) return null
  redirect(`${payload.config.routes.admin}?sem-acesso=menu`)
}
