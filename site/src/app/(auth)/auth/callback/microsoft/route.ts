import config from '@payload-config'
import { NextResponse, type NextRequest } from 'next/server'
import { getPayload } from 'payload'

import { EntraError, exchangeCode, verifyIdToken } from '@/auth/entra'
import { resolveIdentity } from '@/auth/link'
import { isTenantAllowed, payloadIdentityStore } from '@/auth/payload-store'
import { cookieOptions, OIDC_COOKIE, SESSION_COOKIE, signSession, verifyOidcState } from '@/auth/session'
import { writeAudit } from '@/hooks/audit'
import { env } from '@/lib/env'

export const dynamic = 'force-dynamic'

/**
 * Regresso da Microsoft. Valida o pedido, o token e a associação ao perfil
 * interno; só então abre a sessão. Qualquer falha termina no ecrã de login com
 * uma mensagem genérica e fica no registo de auditoria.
 */
export async function GET(req: NextRequest) {
  const payload = await getPayload({ config })
  const params = req.nextUrl.searchParams
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? null

  const fail = async (code: string, detalhe?: string) => {
    await writeAudit(payload, { evento: 'login_recusado', detalhe: detalhe ? `${code}: ${detalhe}` : code, ip })
    const res = NextResponse.redirect(new URL(`/admin/login?erro=${encodeURIComponent(code)}`, env.serverURL))
    res.cookies.set(OIDC_COOKIE, '', cookieOptions(0, '/auth'))
    res.headers.set('Cache-Control', 'no-store')
    return res
  }

  const raw = req.cookies.get(OIDC_COOKIE)?.value
  const st = raw ? await verifyOidcState(raw) : null
  if (!st || params.get('state') !== st.state) return fail('state')

  if (params.get('error')) return fail('entra_error', params.get('error') ?? undefined)
  const code = params.get('code')
  if (!code) return fail('entra_error', 'sem código')

  let identity
  try {
    const idToken = await exchangeCode(code, st.codeVerifier)
    identity = await verifyIdToken(idToken, {
      expectedNonce: st.nonce,
      isTenantAllowed: (tid) => isTenantAllowed(payload, tid),
    })
  } catch (e) {
    if (e instanceof EntraError && e.code === 'tenant_not_allowed') return fail('tenant_not_allowed', e.message)
    return fail('token', (e as Error).message)
  }

  const result = await resolveIdentity(payloadIdentityStore(payload), identity)
  if (!result.ok) return fail(result.reason, identity.email)

  const user = await payload.update({
    collection: 'users',
    id: result.user.id,
    data: { ultimoLogin: new Date().toISOString() },
    depth: 0,
    overrideAccess: true,
    context: { skipAudit: true },
  })

  await writeAudit(payload, {
    evento: 'login',
    utilizador: user.id,
    detalhe: `Microsoft${result.linked ? ' (primeira associação)' : ''}`,
    ip,
  })

  const token = await signSession({ sub: String(user.id), sv: user.sessionVersion ?? 0, amr: 'entra' })
  const res = NextResponse.redirect(new URL(st.returnTo, env.serverURL))
  res.cookies.set(SESSION_COOKIE, token, cookieOptions(env.sessionMaxAgeHours * 3600))
  res.cookies.set(OIDC_COOKIE, '', cookieOptions(0, '/auth'))
  res.headers.set('Cache-Control', 'no-store')
  return res
}
