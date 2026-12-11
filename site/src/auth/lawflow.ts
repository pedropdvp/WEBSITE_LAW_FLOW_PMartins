/**
 * Entrar com LawFlow (plano CRM/ERP, fase 3): um só login para o back-office e o
 * LawFlow, o CRM/ERP do LexVision. OpenID Connect, fluxo authorization code + PKCE,
 * como os logins Google e Microsoft, contra o fornecedor de identidade do LexVision
 * (o local em desenvolvimento, o AWS Cognito em produção).
 *
 * - A conta liga-se só pelo "sub" do LawFlow, nunca pelo email.
 * - O perfil vem do LexVision (GET /api/v1/me no escritório ligado ao website, em
 *   Plataforma > Plano e funcionalidades), no login e de 60 em 60 segundos: quem saiu em
 *   todo o lado (V077) ou deixou de ser membro perde o acesso no pedido seguinte.
 * - Na mesma verificação, as funcionalidades do CRM e do ERP que a pessoa pode abrir
 *   (GET /api/v1/me/entitlements, fase 4), para os menus CRM e ERP. Só códigos: nenhum
 *   dado jurídico passa pelo site.
 * - Os tokens nunca chegam ao navegador: ficam num cookie HttpOnly cifrado (lawflow-session.ts).
 */
import { createRemoteJWKSet, decodeProtectedHeader, jwtVerify, type JWTPayload, type JWTVerifyGetKey } from 'jose'

import { env } from '@/lib/env'

import { pkceChallenge } from './entra'

export const lawflowRedirectURI = () => `${env.serverURL}/auth/callback/lawflow`
export const lawflowPostLogoutURI = () => `${env.serverURL}/admin/login?saiu=1`

export class LawflowError extends Error {
  constructor(
    public code: string,
    detail?: string,
  ) {
    super(detail ? `${code}: ${detail}` : code)
  }
}

type Fetch = typeof fetch

export type LawflowSettings = { authority: string; clientId: string; apiURL: string }

const settings = (): LawflowSettings => env.lawflow

/* ---------- Descoberta ---------- */

export type Discovery = {
  issuer: string
  authorization_endpoint: string
  token_endpoint: string
  jwks_uri: string
  end_session_endpoint?: string
}

let discoveryCache: { authority: string; value: Discovery; at: number } | null = null

/** O documento de descoberta, guardado durante 10 minutos; o emissor tem de ser o configurado. */
export async function discovery(opts: { fetch?: Fetch; settings?: LawflowSettings } = {}): Promise<Discovery> {
  const { authority } = opts.settings ?? settings()
  if (!opts.fetch && discoveryCache && discoveryCache.authority === authority && Date.now() - discoveryCache.at < 10 * 60_000) {
    return discoveryCache.value
  }
  const res = await (opts.fetch ?? fetch)(`${authority}/.well-known/openid-configuration`, { cache: 'no-store' })
  if (!res.ok) throw new LawflowError('discovery', `HTTP ${res.status}`)
  const value = (await res.json()) as Discovery
  if (value.issuer !== authority) throw new LawflowError('discovery', 'emissor diferente do configurado')
  if (!opts.fetch) discoveryCache = { authority, value, at: Date.now() }
  return value
}

/* ---------- Pedido de autorização ---------- */

export async function buildLawflowAuthorizeURL(
  params: { state: string; nonce: string; codeVerifier: string },
  opts: { fetch?: Fetch; settings?: LawflowSettings } = {},
): Promise<string> {
  const meta = await discovery(opts)
  const url = new URL(meta.authorization_endpoint)
  url.searchParams.set('client_id', (opts.settings ?? settings()).clientId)
  url.searchParams.set('response_type', 'code')
  url.searchParams.set('redirect_uri', lawflowRedirectURI())
  url.searchParams.set('scope', 'openid email profile')
  url.searchParams.set('state', params.state)
  url.searchParams.set('nonce', params.nonce)
  url.searchParams.set('code_challenge', await pkceChallenge(params.codeVerifier))
  url.searchParams.set('code_challenge_method', 'S256')
  return url.toString()
}

export type LawflowTokens = { accessToken: string; refreshToken: string; idToken: string }

export async function exchangeLawflowCode(
  code: string,
  codeVerifier: string,
  opts: { fetch?: Fetch; settings?: LawflowSettings } = {},
): Promise<LawflowTokens> {
  const meta = await discovery(opts)
  const res = await (opts.fetch ?? fetch)(meta.token_endpoint, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'authorization_code',
      client_id: (opts.settings ?? settings()).clientId,
      code,
      redirect_uri: lawflowRedirectURI(),
      code_verifier: codeVerifier,
    }),
    cache: 'no-store',
  })
  const json = (await res.json().catch(() => ({}))) as Record<string, string | undefined>
  if (!res.ok || !json.access_token || !json.id_token || !json.refresh_token) {
    throw new LawflowError('token_exchange', json.error ?? `HTTP ${res.status}`)
  }
  return { accessToken: json.access_token, refreshToken: json.refresh_token, idToken: json.id_token }
}

/** Um novo token de acesso; null quando a renovação foi recusada (saiu em todo o lado, conta desativada). */
export async function refreshLawflowToken(refreshToken: string, opts: { fetch?: Fetch; settings?: LawflowSettings } = {}): Promise<string | null> {
  const meta = await discovery(opts)
  const res = await (opts.fetch ?? fetch)(meta.token_endpoint, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'refresh_token', client_id: (opts.settings ?? settings()).clientId, refresh_token: refreshToken }),
    cache: 'no-store',
  })
  if (res.status === 400 || res.status === 401) return null
  const json = (await res.json().catch(() => ({}))) as { access_token?: string }
  if (!res.ok || !json.access_token) throw new LawflowError('refresh', `HTTP ${res.status}`)
  return json.access_token
}

/* ---------- Token de identidade ---------- */

export type LawflowIdentity = { sub: string; email: string; name: string }

let jwksCache: { uri: string; set: JWTVerifyGetKey } | null = null

export async function verifyLawflowIdToken(
  idToken: string,
  opts: { expectedNonce: string; getKey?: JWTVerifyGetKey; fetch?: Fetch; settings?: LawflowSettings },
): Promise<LawflowIdentity> {
  if (decodeProtectedHeader(idToken).alg !== 'RS256') throw new LawflowError('alg')
  const s = opts.settings ?? settings()
  let getKey = opts.getKey
  if (!getKey) {
    const meta = await discovery(opts)
    if (!jwksCache || jwksCache.uri !== meta.jwks_uri) jwksCache = { uri: meta.jwks_uri, set: createRemoteJWKSet(new URL(meta.jwks_uri)) }
    getKey = jwksCache.set
  }

  let claims: JWTPayload & Record<string, unknown>
  try {
    const result = await jwtVerify(idToken, getKey, { audience: s.clientId, issuer: s.authority, algorithms: ['RS256'], clockTolerance: 60 })
    claims = result.payload as typeof claims
  } catch (e) {
    throw new LawflowError('id_token_invalid', (e as Error).message)
  }
  if (claims.token_use !== undefined && claims.token_use !== 'id') throw new LawflowError('id_token_invalid', 'não é um token de identidade')
  if (claims.nonce !== opts.expectedNonce) throw new LawflowError('nonce')
  const sub = typeof claims.sub === 'string' ? claims.sub : ''
  if (!sub) throw new LawflowError('claims_missing')
  const email = String(claims.email ?? '').trim().toLowerCase()
  if (!email.includes('@')) throw new LawflowError('email_missing')
  return { sub, email, name: String(claims.name ?? email) }
}

/* ---------- Perfil no LexVision ---------- */

export type Perfil = 'admin' | 'socio' | 'advogado' | 'assistente'

/**
 * Perfis do LexVision → perfis do back-office (decidido em 2026-11-13). Com vários perfis,
 * vale o mais alto. O Administrador da Plataforma do LexVision é o Administrador (Pharus).
 * Quem só é cliente do Portal (CLIENT_GUEST) não entra.
 */
const PERFIS_LEXVISION: Record<string, Perfil> = {
  PARTNER: 'socio',
  LAWYER: 'advogado',
  TRAINEE: 'advogado',
  PARALEGAL: 'assistente',
  ADMINISTRATIVE: 'assistente',
  FINANCE: 'assistente',
  COMPLIANCE: 'assistente',
  SYSTEM_ADMIN: 'assistente',
}
const ORDEM: Perfil[] = ['admin', 'socio', 'advogado', 'assistente']

export function perfilFromLexvision(roles: string[], platformAdmin: boolean): Perfil | null {
  if (platformAdmin) return 'admin'
  const perfis = roles.map((r) => PERFIS_LEXVISION[r]).filter((p): p is Perfil => Boolean(p))
  if (perfis.length === 0) return null
  return ORDEM.find((p) => perfis.includes(p)) ?? null
}

export type LexvisionMe = { roles: string[]; platformAdmin: boolean; email: string; displayName: string | null }

/** 'revoked' = 401 (sessão terminada ou token expirado); 'denied' = sem acesso ao escritório. */
export async function fetchLexvisionMe(
  accessToken: string,
  tenantId: string,
  opts: { fetch?: Fetch; settings?: LawflowSettings } = {},
): Promise<{ ok: true; me: LexvisionMe } | { ok: false; reason: 'revoked' | 'denied' }> {
  const s = opts.settings ?? settings()
  const res = await (opts.fetch ?? fetch)(`${s.apiURL}/api/v1/me`, {
    headers: { authorization: `Bearer ${accessToken}`, 'x-tenant-id': tenantId, accept: 'application/json' },
    cache: 'no-store',
  })
  if (res.status === 401) return { ok: false, reason: 'revoked' }
  if (res.status === 403 || res.status === 404) return { ok: false, reason: 'denied' }
  if (!res.ok) throw new LawflowError('lexvision', `HTTP ${res.status}`)
  const json = (await res.json()) as { roles?: string[]; platformAdmin?: boolean; user?: { email?: string; displayName?: string | null } }
  return {
    ok: true,
    me: { roles: json.roles ?? [], platformAdmin: json.platformAdmin === true, email: json.user?.email ?? '', displayName: json.user?.displayName ?? null },
  }
}

/** Uma funcionalidade do CRM ou do ERP que a pessoa pode usar; canOpen: o perfil abre a página no LawFlow. */
export type Funcionalidade = { code: string; module: 'CRM' | 'ERP'; canOpen: boolean }

/** As funcionalidades da pessoa no escritório (plano CRM/ERP, fase 4). Mesmas razões de recusa que fetchLexvisionMe. */
export async function fetchLexvisionEntitlements(
  accessToken: string,
  tenantId: string,
  opts: { fetch?: Fetch; settings?: LawflowSettings } = {},
): Promise<{ ok: true; features: Funcionalidade[] } | { ok: false; reason: 'revoked' | 'denied' }> {
  const s = opts.settings ?? settings()
  const res = await (opts.fetch ?? fetch)(`${s.apiURL}/api/v1/me/entitlements`, {
    headers: { authorization: `Bearer ${accessToken}`, 'x-tenant-id': tenantId, accept: 'application/json' },
    cache: 'no-store',
  })
  if (res.status === 401) return { ok: false, reason: 'revoked' }
  if (res.status === 403 || res.status === 404) return { ok: false, reason: 'denied' }
  if (!res.ok) throw new LawflowError('lexvision', `HTTP ${res.status}`)
  const json = (await res.json()) as { features?: { code?: unknown; module?: unknown; canOpen?: unknown }[] }
  const features = (json.features ?? [])
    .filter((f) => typeof f.code === 'string' && (f.module === 'CRM' || f.module === 'ERP'))
    .map((f) => ({ code: f.code as string, module: f.module as 'CRM' | 'ERP', canOpen: f.canOpen === true }))
  return { ok: true, features }
}

/** «Sair»: termina todas as sessões da pessoa, no back-office e no LawFlow (V077). */
export async function revokeLexvisionSessions(
  accessToken: string,
  tenantId: string,
  opts: { fetch?: Fetch; settings?: LawflowSettings } = {},
): Promise<boolean> {
  const s = opts.settings ?? settings()
  const res = await (opts.fetch ?? fetch)(`${s.apiURL}/api/v1/me/sessions/revoke`, {
    method: 'POST',
    headers: { authorization: `Bearer ${accessToken}`, 'x-tenant-id': tenantId },
    cache: 'no-store',
  })
  return res.ok
}

/* ---------- Verificação de 60 em 60 segundos ---------- */

export const CHECK_INTERVAL_MS = 60_000

export type CheckResult = { ok: true; perfil: Perfil; funcionalidades: Funcionalidade[] } | { ok: false }

type Entry = { at: number; tenantId: string; result: CheckResult; accessToken: string; pending?: Promise<CheckResult> }

/**
 * Pergunta ao LexVision se a pessoa ainda tem acesso, com que perfil e que funcionalidades
 * pode abrir, no máximo uma vez por minuto por sessão (a chave é a sessão, nunca o token em
 * claro) e de novo quando o escritório ligado muda. O token de acesso renovado fica só na
 * memória do servidor; o cookie mantém o de renovação. Sem resposta do LexVision, falha fechado.
 */
export function createLawflowChecker(deps: {
  fetchMe: typeof fetchLexvisionMe
  fetchEntitlements: typeof fetchLexvisionEntitlements
  refresh: typeof refreshLawflowToken
  now?: () => number
}) {
  const entries = new Map<string, Entry>()
  const now = deps.now ?? Date.now

  async function run(key: string, tokens: { accessToken: string; refreshToken: string }, tenantId: string): Promise<CheckResult> {
    let accessToken = entries.get(key)?.accessToken ?? tokens.accessToken
    let me = await deps.fetchMe(accessToken, tenantId)
    if (!me.ok && me.reason === 'revoked') {
      const renewed = await deps.refresh(tokens.refreshToken)
      if (!renewed) return { ok: false }
      accessToken = renewed
      me = await deps.fetchMe(accessToken, tenantId)
    }
    const perfil = me.ok ? perfilFromLexvision(me.me.roles, me.me.platformAdmin) : null
    const entitlements = perfil ? await deps.fetchEntitlements(accessToken, tenantId) : null
    const result: CheckResult = perfil && entitlements?.ok ? { ok: true, perfil, funcionalidades: entitlements.features } : { ok: false }
    entries.set(key, { at: now(), tenantId, result, accessToken })
    return result
  }

  return {
    async check(key: string, tokens: { accessToken: string; refreshToken: string }, tenantId: string): Promise<CheckResult> {
      const entry = entries.get(key)
      if (entry?.pending && entry.tenantId === tenantId) return entry.pending
      if (entry && entry.tenantId === tenantId && now() - entry.at < CHECK_INTERVAL_MS) return entry.result
      const pending = run(key, tokens, tenantId).catch((): CheckResult => {
        entries.delete(key)
        return { ok: false }
      })
      entries.set(key, { ...(entry ?? { at: 0, result: { ok: false }, accessToken: tokens.accessToken }), tenantId, pending })
      const result = await pending
      const settled = entries.get(key)
      if (settled) delete settled.pending
      return result
    },
    /** O token de acesso mais recente desta sessão (para «Sair»). */
    accessToken(key: string): string | undefined {
      return entries.get(key)?.accessToken
    },
    forget(key: string) {
      entries.delete(key)
    },
  }
}

export const lawflowChecker = createLawflowChecker({
  fetchMe: (token, tenantId) => fetchLexvisionMe(token, tenantId),
  fetchEntitlements: (token, tenantId) => fetchLexvisionEntitlements(token, tenantId),
  refresh: (token) => refreshLawflowToken(token),
})
