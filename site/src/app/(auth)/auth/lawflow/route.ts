import config from '@payload-config'
import { NextResponse, type NextRequest } from 'next/server'
import { getPayload } from 'payload'

import { randomToken } from '@/auth/entra'
import { buildLawflowAuthorizeURL } from '@/auth/lawflow'
import { lawflowEscritorio } from '@/auth/lawflow-escritorio'
import { cookieOptions, OIDC_COOKIE, safeReturnTo, signOidcState } from '@/auth/session'
import { env, lawflowConfigured } from '@/lib/env'

export const dynamic = 'force-dynamic'

/** Início do «Entrar com LawFlow»: gera state, nonce e PKCE e envia o utilizador para o fornecedor de identidade. */
export async function GET(req: NextRequest) {
  if (!lawflowConfigured() || !(await lawflowEscritorio(await getPayload({ config })))) {
    return NextResponse.redirect(new URL('/admin/login?erro=lawflow_not_configured', env.serverURL))
  }

  const state = randomToken()
  const nonce = randomToken()
  const codeVerifier = randomToken(48)
  const returnTo = safeReturnTo(req.nextUrl.searchParams.get('returnTo'))

  let target: string
  try {
    target = await buildLawflowAuthorizeURL({ state, nonce, codeVerifier })
  } catch {
    return NextResponse.redirect(new URL('/admin/login?erro=lawflow_indisponivel', env.serverURL))
  }
  const res = NextResponse.redirect(target)
  res.cookies.set(OIDC_COOKIE, await signOidcState({ state, nonce, codeVerifier, returnTo }), cookieOptions(10 * 60, '/auth'))
  res.headers.set('Cache-Control', 'no-store')
  return res
}
