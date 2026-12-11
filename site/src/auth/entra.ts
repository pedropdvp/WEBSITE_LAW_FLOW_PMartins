/**
 * Login com Microsoft Entra ID (OpenID Connect, fluxo authorization code + PKCE).
 *
 * A aplicação é registada como inquilino único (single-tenant): a autoridade é o
 * inquilino do escritório, por isso contas de outras organizações nem chegam a
 * receber um token. Mesmo assim o token é validado por inteiro aqui: assinatura,
 * emissor, audiência, validade, nonce e inquilino (defesa em profundidade).
 *
 * Para aceitar organizações externas no futuro (clientes, parceiros), muda-se a
 * autoridade para "organizations" e cada inquilino autorizado passa a ser uma
 * entrada na coleção Organizações; a validação abaixo já está preparada.
 */
import { createRemoteJWKSet, decodeProtectedHeader, jwtVerify, type JWTPayload, type JWTVerifyGetKey } from 'jose'

import { env } from '@/lib/env'

const LOGIN_HOST = 'https://login.microsoftonline.com'

export const redirectURI = () => `${env.serverURL}/auth/callback/microsoft`

function authority(): string {
  return env.entra.tenantId
}

/* ---------- PKCE e valores aleatórios ---------- */

function base64url(bytes: Uint8Array): string {
  let s = ''
  for (const b of bytes) s += String.fromCharCode(b)
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

export function randomToken(bytes = 32): string {
  return base64url(crypto.getRandomValues(new Uint8Array(bytes)))
}

export async function pkceChallenge(verifier: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier))
  return base64url(new Uint8Array(digest))
}

/* ---------- Pedido de autorização ---------- */

export async function buildAuthorizeURL(params: {
  state: string
  nonce: string
  codeVerifier: string
  loginHint?: string
}): Promise<string> {
  const url = new URL(`${LOGIN_HOST}/${authority()}/oauth2/v2.0/authorize`)
  url.searchParams.set('client_id', env.entra.clientId)
  url.searchParams.set('response_type', 'code')
  url.searchParams.set('redirect_uri', redirectURI())
  url.searchParams.set('response_mode', 'query')
  url.searchParams.set('scope', 'openid profile email')
  url.searchParams.set('state', params.state)
  url.searchParams.set('nonce', params.nonce)
  url.searchParams.set('code_challenge', await pkceChallenge(params.codeVerifier))
  url.searchParams.set('code_challenge_method', 'S256')
  url.searchParams.set('prompt', 'select_account')
  if (params.loginHint) url.searchParams.set('login_hint', params.loginHint)
  return url.toString()
}

/* ---------- Troca do código pelo token ---------- */

export async function exchangeCode(code: string, codeVerifier: string): Promise<string> {
  const body = new URLSearchParams({
    client_id: env.entra.clientId,
    client_secret: env.entra.clientSecret,
    grant_type: 'authorization_code',
    code,
    redirect_uri: redirectURI(),
    code_verifier: codeVerifier,
    scope: 'openid profile email',
  })
  const res = await fetch(`${LOGIN_HOST}/${authority()}/oauth2/v2.0/token`, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body,
    cache: 'no-store',
  })
  const json = (await res.json().catch(() => ({}))) as { id_token?: string; error?: string }
  if (!res.ok || !json.id_token) {
    throw new EntraError('token_exchange', json.error ?? `HTTP ${res.status}`)
  }
  return json.id_token
}

/* ---------- Validação do token de identidade ---------- */

export class EntraError extends Error {
  constructor(
    public code: string,
    detail?: string,
  ) {
    super(detail ? `${code}: ${detail}` : code)
  }
}

export type EntraIdentity = {
  /** Identificador imutável do utilizador no inquilino (claim oid). */
  oid: string
  /** Inquilino (claim tid). */
  tid: string
  email: string
  name: string
  /** Métodos de autenticação, quando o Entra os inclui (claim amr). */
  amr: string[]
}

let jwksCache: { tenant: string; getKey: JWTVerifyGetKey } | null = null

function defaultJWKS(): JWTVerifyGetKey {
  const tenant = authority()
  if (!jwksCache || jwksCache.tenant !== tenant) {
    jwksCache = {
      tenant,
      getKey: createRemoteJWKSet(new URL(`${LOGIN_HOST}/${tenant}/discovery/v2.0/keys`)),
    }
  }
  return jwksCache.getKey
}

export async function verifyIdToken(
  idToken: string,
  opts: {
    expectedNonce: string
    isTenantAllowed: (tid: string) => boolean | Promise<boolean>
    clientId?: string
    getKey?: JWTVerifyGetKey
  },
): Promise<EntraIdentity> {
  if (decodeProtectedHeader(idToken).alg !== 'RS256') throw new EntraError('alg')

  let claims: JWTPayload & Record<string, unknown>
  try {
    const result = await jwtVerify(idToken, opts.getKey ?? defaultJWKS(), {
      audience: opts.clientId ?? env.entra.clientId,
      algorithms: ['RS256'],
      clockTolerance: 60,
    })
    claims = result.payload as typeof claims
  } catch (e) {
    throw new EntraError('id_token_invalid', (e as Error).message)
  }

  const tid = typeof claims.tid === 'string' ? claims.tid : ''
  const oid = typeof claims.oid === 'string' ? claims.oid : ''
  if (!tid || !oid) throw new EntraError('claims_missing')

  // O emissor tem de ser exatamente o do inquilino que assina o token.
  if (claims.iss !== `${LOGIN_HOST}/${tid}/v2.0`) throw new EntraError('issuer')
  if (claims.nonce !== opts.expectedNonce) throw new EntraError('nonce')
  if (!(await opts.isTenantAllowed(tid))) throw new EntraError('tenant_not_allowed', tid)

  const email = String(claims.email ?? claims.preferred_username ?? '')
    .trim()
    .toLowerCase()
  if (!email.includes('@')) throw new EntraError('email_missing')

  return {
    oid,
    tid,
    email,
    name: String(claims.name ?? email),
    amr: Array.isArray(claims.amr) ? claims.amr.map(String) : [],
  }
}

export function logoutURL(postLogoutRedirect: string): string {
  const url = new URL(`${LOGIN_HOST}/${authority()}/oauth2/v2.0/logout`)
  url.searchParams.set('post_logout_redirect_uri', postLogoutRedirect)
  return url.toString()
}
