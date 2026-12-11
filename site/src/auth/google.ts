/**
 * Login com Google (contas Gmail do escritório): OpenID Connect, fluxo
 * authorization code + PKCE, como o login Microsoft (entra.ts).
 *
 * O token de identidade é validado por inteiro: assinatura (chaves públicas da
 * Google), emissor, audiência (o nosso client ID), validade, nonce e email
 * verificado. A chave da identidade é o "sub" da Google (imutável); o email só
 * serve para a primeira associação a uma conta registada pelo sócio.
 */
import { createRemoteJWKSet, decodeProtectedHeader, jwtVerify, type JWTPayload, type JWTVerifyGetKey } from 'jose'

import { env } from '@/lib/env'

import { pkceChallenge } from './entra'

const AUTHORIZE = 'https://accounts.google.com/o/oauth2/v2/auth'
const TOKEN = 'https://oauth2.googleapis.com/token'
const JWKS = 'https://www.googleapis.com/oauth2/v3/certs'
/** A Google emite o token com um destes dois emissores. */
const EMISSORES = ['https://accounts.google.com', 'accounts.google.com']

export const googleRedirectURI = () => `${env.serverURL}/auth/callback/google`

export class GoogleError extends Error {
  constructor(
    public code: string,
    detail?: string,
  ) {
    super(detail ? `${code}: ${detail}` : code)
  }
}

export type GoogleIdentity = {
  /** Identificador imutável da conta Google (claim sub). */
  sub: string
  email: string
  name: string
}

export async function buildGoogleAuthorizeURL(params: { state: string; nonce: string; codeVerifier: string }): Promise<string> {
  const url = new URL(AUTHORIZE)
  url.searchParams.set('client_id', env.google.clientId)
  url.searchParams.set('response_type', 'code')
  url.searchParams.set('redirect_uri', googleRedirectURI())
  url.searchParams.set('scope', 'openid email profile')
  url.searchParams.set('state', params.state)
  url.searchParams.set('nonce', params.nonce)
  url.searchParams.set('code_challenge', await pkceChallenge(params.codeVerifier))
  url.searchParams.set('code_challenge_method', 'S256')
  url.searchParams.set('prompt', 'select_account')
  return url.toString()
}

export async function exchangeGoogleCode(code: string, codeVerifier: string): Promise<string> {
  const body = new URLSearchParams({
    client_id: env.google.clientId,
    client_secret: env.google.clientSecret,
    grant_type: 'authorization_code',
    code,
    redirect_uri: googleRedirectURI(),
    code_verifier: codeVerifier,
  })
  const res = await fetch(TOKEN, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body,
    cache: 'no-store',
  })
  const json = (await res.json().catch(() => ({}))) as { id_token?: string; error?: string }
  if (!res.ok || !json.id_token) throw new GoogleError('token_exchange', json.error ?? `HTTP ${res.status}`)
  return json.id_token
}

let jwks: JWTVerifyGetKey | null = null
const defaultJWKS = () => (jwks ??= createRemoteJWKSet(new URL(JWKS)))

export async function verifyGoogleIdToken(
  idToken: string,
  opts: { expectedNonce: string; clientId?: string; getKey?: JWTVerifyGetKey },
): Promise<GoogleIdentity> {
  if (decodeProtectedHeader(idToken).alg !== 'RS256') throw new GoogleError('alg')

  let claims: JWTPayload & Record<string, unknown>
  try {
    const result = await jwtVerify(idToken, opts.getKey ?? defaultJWKS(), {
      audience: opts.clientId ?? env.google.clientId,
      issuer: EMISSORES,
      algorithms: ['RS256'],
      clockTolerance: 60,
    })
    claims = result.payload as typeof claims
  } catch (e) {
    throw new GoogleError('id_token_invalid', (e as Error).message)
  }

  const sub = typeof claims.sub === 'string' ? claims.sub : ''
  if (!sub) throw new GoogleError('claims_missing')
  if (claims.nonce !== opts.expectedNonce) throw new GoogleError('nonce')
  // Sem email verificado pela Google, não se pode confiar no endereço.
  if (claims.email_verified !== true && claims.email_verified !== 'true') throw new GoogleError('email_not_verified')

  const email = String(claims.email ?? '').trim().toLowerCase()
  if (!email.includes('@')) throw new GoogleError('email_missing')

  return { sub, email, name: String(claims.name ?? email) }
}
