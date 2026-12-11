import config from '@payload-config'
import { NextResponse, type NextRequest } from 'next/server'
import { getPayload } from 'payload'

import { exchangeLawflowCode, fetchLexvisionMe, LawflowError, perfilFromLexvision, verifyLawflowIdToken } from '@/auth/lawflow'
import { lawflowEscritorio } from '@/auth/lawflow-escritorio'
import { LAWFLOW_COOKIE, sealLawflowCookie } from '@/auth/lawflow-session'
import { resolveLawflowIdentity } from '@/auth/link'
import { payloadLawflowStore } from '@/auth/payload-store'
import { cookieOptions, OIDC_COOKIE, SESSION_COOKIE, signSession, verifyOidcState } from '@/auth/session'
import { writeAudit } from '@/hooks/audit'
import { env } from '@/lib/env'

export const dynamic = 'force-dynamic'

/**
 * Regresso do LawFlow. Valida o pedido e o token de identidade, pergunta ao LexVision
 * o perfil da pessoa no escritório ligado ao website (Plataforma), liga ou cria a conta pelo
 * "sub" e só então abre a sessão. Qualquer falha termina no ecrã de login com uma
 * mensagem genérica e fica no registo de auditoria.
 */
export async function GET(req: NextRequest) {
  const payload = await getPayload({ config })
  const params = req.nextUrl.searchParams
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? null

  const fail = async (code: string, detalhe?: string) => {
    await writeAudit(payload, { evento: 'login_recusado', detalhe: `LawFlow: ${detalhe ? `${code}: ${detalhe}` : code}`, ip })
    const res = NextResponse.redirect(new URL(`/admin/login?erro=${encodeURIComponent(code)}`, env.serverURL))
    res.cookies.set(OIDC_COOKIE, '', cookieOptions(0, '/auth'))
    res.headers.set('Cache-Control', 'no-store')
    return res
  }

  const raw = req.cookies.get(OIDC_COOKIE)?.value
  const st = raw ? await verifyOidcState(raw) : null
  if (!st || params.get('state') !== st.state) return fail('state')

  if (params.get('error')) return fail('lawflow_error', params.get('error') ?? undefined)
  const code = params.get('code')
  if (!code) return fail('lawflow_error', 'sem código')
  const escritorio = await lawflowEscritorio(payload)
  if (!escritorio) return fail('lawflow_not_configured', 'sem escritório ligado')

  let tokens
  let identity
  try {
    tokens = await exchangeLawflowCode(code, st.codeVerifier)
    identity = await verifyLawflowIdToken(tokens.idToken, { expectedNonce: st.nonce })
  } catch (e) {
    return fail('token', (e as Error).message)
  }

  let me
  try {
    me = await fetchLexvisionMe(tokens.accessToken, escritorio)
  } catch (e) {
    return fail('lawflow_indisponivel', e instanceof LawflowError ? e.message : 'sem resposta')
  }
  const perfil = me.ok ? perfilFromLexvision(me.me.roles, me.me.platformAdmin) : null
  if (!perfil) return fail('lawflow_sem_acesso', me.ok ? `perfis ${me.me.roles.join(',') || 'nenhum'}` : me.reason)

  let result
  try {
    result = await resolveLawflowIdentity(payloadLawflowStore(payload), { ...identity, perfil })
  } catch (e) {
    return fail('lawflow_error', `conta: ${(e as Error).message}`)
  }
  if (!result.ok) return fail(result.reason, identity.email)

  // O perfil segue o LexVision. Se uma regra do site o impedir (fica sempre um sócio
  // ativo), mantém-se o guardado e a sessão usa o do LexVision (strategy.ts).
  const loginAt = new Date().toISOString()
  const update = (data: Record<string, unknown>) =>
    payload.update({ collection: 'users', id: result.user.id, data, depth: 0, overrideAccess: true, context: { skipAudit: true } })
  const user = await update({ ultimoLogin: loginAt, ...(result.user.perfil !== perfil ? { perfil } : {}) }).catch(() =>
    update({ ultimoLogin: loginAt }),
  )

  await writeAudit(payload, {
    evento: 'login',
    utilizador: user.id,
    detalhe: `LawFlow (${perfil})${result.created ? ': conta criada no primeiro login' : ''}`,
    ip,
  })

  const session = await signSession({ sub: String(user.id), sv: user.sessionVersion ?? 0, amr: 'lawflow' })
  const res = NextResponse.redirect(new URL(st.returnTo, env.serverURL))
  res.cookies.set(SESSION_COOKIE, session, cookieOptions(env.sessionMaxAgeHours * 3600))
  res.cookies.set(
    LAWFLOW_COOKIE,
    await sealLawflowCookie({ accessToken: tokens.accessToken, refreshToken: tokens.refreshToken, sub: identity.sub }),
    cookieOptions(env.sessionMaxAgeHours * 3600),
  )
  res.cookies.set(OIDC_COOKIE, '', cookieOptions(0, '/auth'))
  res.headers.set('Cache-Control', 'no-store')
  return res
}
