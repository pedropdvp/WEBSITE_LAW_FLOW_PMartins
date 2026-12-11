import { headers } from 'next/headers'
import type { Payload } from 'payload'

import { env, lawflowConfigured } from '@/lib/env'
import {
  type EntradaLawflow,
  gruposLawflow,
  type GrupoLawflow,
} from '@/lib/lawflow-funcionalidades'

import { lawflowChecker } from './lawflow'
import { lawflowEscritorio } from './lawflow-escritorio'
import { lawflowSessionKey, readLawflowCookie } from './lawflow-session'

export type MenuLawflow =
  /** A sessão é do LawFlow: os grupos CRM e ERP da pessoa (podem vir vazios). */
  | { estado: 'ligado'; grupos: { rotulo: GrupoLawflow; itens: EntradaLawflow[] }[] }
  /** O website está ligado a um escritório, mas a pessoa entrou com outro login. */
  | { estado: 'outro-login' }
  /** Sem LawFlow neste website (não configurado ou sem escritório ligado). */
  | { estado: 'desligado' }

/**
 * Os menus CRM e ERP do back-office (plano CRM/ERP, fase 4), no servidor. Usa a verificação
 * que a estratégia de sessão já fez neste pedido (no máximo uma pergunta ao LexVision por
 * minuto): o site recebe só códigos de funcionalidades e não guarda nada.
 */
export async function menuLawflow(payload: Payload, user: unknown): Promise<MenuLawflow> {
  if (!lawflowConfigured()) return { estado: 'desligado' }
  const escritorio = await lawflowEscritorio(payload)
  if (!escritorio) return { estado: 'desligado' }
  const id = (user as { id?: number | string } | null)?.id
  const tokens = await readLawflowCookie(await headers())
  if (!id || !tokens) return { estado: 'outro-login' }
  // O «ID da conta LawFlow» não chega aos componentes (leitura restrita): lê-se aqui, como na estratégia.
  const conta = await payload.findByID({ collection: 'users', id, depth: 0, overrideAccess: true }).catch(() => null)
  if (!conta?.lawflowSub || tokens.sub !== conta.lawflowSub) return { estado: 'outro-login' }
  const check = await lawflowChecker.check(lawflowSessionKey(tokens), tokens, escritorio)
  if (!check.ok) return { estado: 'outro-login' }
  return {
    estado: 'ligado',
    grupos: gruposLawflow(check.funcionalidades, env.lawflow.webURL, escritorio),
  }
}
