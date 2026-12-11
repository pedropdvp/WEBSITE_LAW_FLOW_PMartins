import { NextResponse, type NextRequest } from 'next/server'

import { randomToken } from '@/auth/entra'
import { buildGoogleAuthorizeURL } from '@/auth/google'
import { cookieOptions, OIDC_COOKIE, safeReturnTo, signOidcState } from '@/auth/session'
import { env, googleConfigured } from '@/lib/env'

export const dynamic = 'force-dynamic'

/** Início do login com Google: gera state, nonce e PKCE e envia o utilizador para a Google. */
export async function GET(req: NextRequest) {
  if (!googleConfigured()) {
    return NextResponse.redirect(new URL('/admin/login?erro=google_not_configured', env.serverURL))
  }

  const state = randomToken()
  const nonce = randomToken()
  const codeVerifier = randomToken(48)
  const returnTo = safeReturnTo(req.nextUrl.searchParams.get('returnTo'))

  const res = NextResponse.redirect(await buildGoogleAuthorizeURL({ state, nonce, codeVerifier }))
  res.cookies.set(OIDC_COOKIE, await signOidcState({ state, nonce, codeVerifier, returnTo }), cookieOptions(10 * 60, '/auth'))
  res.headers.set('Cache-Control', 'no-store')
  return res
}
