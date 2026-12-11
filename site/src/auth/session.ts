/**
 * Sessão do back-office e estado temporário do login OpenID Connect.
 *
 * Os dois vivem em cookies HttpOnly assinados (JWT HS256). A chave deriva do
 * PAYLOAD_SECRET com um rótulo próprio por finalidade, para que um cookie de
 * estado nunca possa ser aceite como sessão e vice-versa.
 */
import { jwtVerify, SignJWT } from 'jose'

import { env } from '@/lib/env'

export const SESSION_COOKIE = 'lfp_session'
export const OIDC_COOKIE = 'wsb_oidc'
const ISSUER = 'wsb-legal'

type Purpose = 'session' | 'oidc' | 'lawflow'

const keyCache = new Map<Purpose, Uint8Array>()

async function keyFor(purpose: Purpose, secret = env.payloadSecret): Promise<Uint8Array> {
  const cached = keyCache.get(purpose)
  if (cached && secret === env.payloadSecret) return cached
  const digest = await crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(`${secret}::wsb-${purpose}-v1`),
  )
  const key = new Uint8Array(digest)
  if (secret === env.payloadSecret) keyCache.set(purpose, key)
  return key
}

/* ---------- Sessão ---------- */

export type SessionClaims = {
  /** ID do utilizador no Payload. */
  sub: string
  /** Versão das sessões do utilizador; muda quando o sócio as termina. */
  sv: number
  /** Estratégia que abriu a sessão. */
  amr: 'entra' | 'google' | 'local' | 'lawflow'
}

export async function signSession(claims: SessionClaims, secret?: string): Promise<string> {
  return new SignJWT({ sv: claims.sv, amr: claims.amr })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(claims.sub)
    .setIssuer(ISSUER)
    .setAudience('wsb-admin')
    .setIssuedAt()
    .setExpirationTime(`${env.sessionMaxAgeHours}h`)
    .sign(await keyFor('session', secret))
}

export async function verifySession(token: string, secret?: string): Promise<SessionClaims | null> {
  try {
    const { payload } = await jwtVerify(token, await keyFor('session', secret), {
      issuer: ISSUER,
      audience: 'wsb-admin',
      algorithms: ['HS256'],
    })
    if (typeof payload.sub !== 'string' || typeof payload.sv !== 'number') return null
    if (payload.amr !== 'entra' && payload.amr !== 'google' && payload.amr !== 'local' && payload.amr !== 'lawflow') return null
    return { sub: payload.sub, sv: payload.sv, amr: payload.amr }
  } catch {
    return null
  }
}

/** Chave (256 bits) do cookie cifrado com os tokens do LawFlow (lawflow-session.ts). */
export async function lawflowKey(secret?: string): Promise<Uint8Array> {
  return keyFor('lawflow', secret)
}

/* ---------- Estado OIDC (state, nonce, PKCE) ---------- */

export type OidcState = {
  state: string
  nonce: string
  codeVerifier: string
  returnTo: string
}

export async function signOidcState(data: OidcState): Promise<string> {
  return new SignJWT({ ...data })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuer(ISSUER)
    .setAudience('wsb-oidc')
    .setIssuedAt()
    .setExpirationTime('10m')
    .sign(await keyFor('oidc'))
}

export async function verifyOidcState(token: string): Promise<OidcState | null> {
  try {
    const { payload } = await jwtVerify(token, await keyFor('oidc'), {
      issuer: ISSUER,
      audience: 'wsb-oidc',
      algorithms: ['HS256'],
    })
    const { state, nonce, codeVerifier, returnTo } = payload as Record<string, unknown>
    if ([state, nonce, codeVerifier, returnTo].some((v) => typeof v !== 'string')) return null
    return { state, nonce, codeVerifier, returnTo } as OidcState
  } catch {
    return null
  }
}

/* ---------- Cookies ---------- */

export function cookieOptions(maxAgeSeconds: number, path = '/') {
  return {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: 'lax' as const,
    path,
    maxAge: maxAgeSeconds,
  }
}

export function readCookie(headers: Headers, name: string): string | undefined {
  const raw = headers.get('cookie')
  if (!raw) return undefined
  for (const part of raw.split(';')) {
    const i = part.indexOf('=')
    if (i === -1) continue
    if (part.slice(0, i).trim() === name) return decodeURIComponent(part.slice(i + 1).trim())
  }
  return undefined
}

/**
 * Só aceita caminhos internos (/admin, /admin/collections/...). Impede
 * redirecionamentos abertos para outros domínios após o login.
 */
export function safeReturnTo(value: string | null | undefined): string {
  if (!value || !value.startsWith('/') || value.startsWith('//') || value.includes('\\')) {
    return '/admin'
  }
  return value
}
