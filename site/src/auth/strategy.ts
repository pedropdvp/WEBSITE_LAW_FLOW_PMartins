/**
 * Estratégia de autenticação do Payload: lê o cookie de sessão emitido depois
 * do login (Microsoft, Google ou LawFlow) e devolve o utilizador. Corre em cada
 * pedido, por isso um utilizador desativado ou com as sessões terminadas pelo
 * sócio perde o acesso de imediato, sem esperar que o cookie expire.
 *
 * Numa sessão «Entrar com LawFlow» (plano CRM/ERP, fase 3) pergunta também ao
 * LexVision, no máximo de 60 em 60 segundos, se a pessoa ainda tem acesso e com que
 * perfil: quem saiu em todo o lado (no LawFlow ou aqui) ou deixou de ser membro do
 * escritório perde o acesso; o perfil usado é sempre o do LexVision.
 */
import type { AuthStrategy } from 'payload'

import { lawflowChecker } from './lawflow'
import { lawflowEscritorio } from './lawflow-escritorio'
import { lawflowSessionKey, readLawflowCookie } from './lawflow-session'
import { readCookie, SESSION_COOKIE, verifySession } from './session'

export const STRATEGY_NAME = 'wsb-session'

export const sessionStrategy: AuthStrategy = {
  name: STRATEGY_NAME,
  authenticate: async ({ headers, payload }) => {
    const token = readCookie(headers, SESSION_COOKIE)
    if (!token) return { user: null }

    const claims = await verifySession(token)
    if (!claims) return { user: null }

    const user = await payload
      .findByID({ collection: 'users', id: claims.sub, depth: 0, overrideAccess: true })
      .catch(() => null)

    if (!user || user.ativo === false) return { user: null }
    if ((user.sessionVersion ?? 0) !== claims.sv) return { user: null }

    if (claims.amr === 'lawflow') {
      const tokens = await readLawflowCookie(headers)
      // Os dois cookies têm de ser da mesma pessoa.
      if (!tokens || !user.lawflowSub || tokens.sub !== user.lawflowSub) return { user: null }
      // Sem escritório ligado ao website (Plataforma), nenhuma sessão LawFlow vale.
      const escritorio = await lawflowEscritorio(payload)
      if (!escritorio) return { user: null }
      const check = await lawflowChecker.check(lawflowSessionKey(tokens), tokens, escritorio)
      if (!check.ok) return { user: null }
      if (check.perfil !== user.perfil) {
        // Guardado quando as regras do site o permitem; a sessão usa já o do LexVision.
        await payload
          .update({ collection: 'users', id: user.id, data: { perfil: check.perfil }, depth: 0, overrideAccess: true, context: { skipAudit: true } })
          .catch(() => null)
      }
      return { user: { ...user, perfil: check.perfil, collection: 'users', _strategy: STRATEGY_NAME } }
    }

    return { user: { ...user, collection: 'users', _strategy: STRATEGY_NAME } }
  },
}
