import { createLocalJWKSet, exportJWK, generateKeyPair, SignJWT, type JWK } from 'jose'
import { beforeAll, describe, expect, it, vi } from 'vitest'

import {
  buildLawflowAuthorizeURL,
  createLawflowChecker,
  fetchLexvisionEntitlements,
  fetchLexvisionMe,
  LawflowError,
  perfilFromLexvision,
  refreshLawflowToken,
  verifyLawflowIdToken,
  type LawflowSettings,
} from './lawflow'
import { lawflowSessionKey, openLawflowCookie, sealLawflowCookie } from './lawflow-session'
import { gruposLawflow, ligacaoLawflow } from '@/lib/lawflow-funcionalidades'

import { normalizarEscritorio } from './lawflow-escritorio'
import { resolveLawflowIdentity, type LawflowIdentityStore, type OrgRecord, type UserRecord } from './link'

const SETTINGS: LawflowSettings = {
  authority: 'http://localhost:8080/oidc',
  clientId: 'website-backoffice',
  apiURL: 'http://localhost:8080',
}
const TENANT = '11111111-1111-1111-1111-111111111111'
const SECRET = 'segredo-de-teste-com-mais-de-32-caracteres-0123456789'

let privateKey: CryptoKey
let jwks: ReturnType<typeof createLocalJWKSet>

beforeAll(async () => {
  const pair = await generateKeyPair('RS256')
  privateKey = pair.privateKey as CryptoKey
  const jwk: JWK = { ...(await exportJWK(pair.publicKey)), kid: 'k1', alg: 'RS256', use: 'sig' }
  jwks = createLocalJWKSet({ keys: [jwk] })
})

async function idToken(overrides: Record<string, unknown> = {}, opts: { aud?: string; iss?: string } = {}) {
  return new SignJWT({ nonce: 'n-1', email: 'Sofia@Exemplo.pt', name: 'Sofia Martins', token_use: 'id', ...overrides })
    .setProtectedHeader({ alg: 'RS256', kid: 'k1' })
    .setSubject('local-socia')
    .setIssuer(opts.iss ?? SETTINGS.authority)
    .setAudience(opts.aud ?? SETTINGS.clientId)
    .setIssuedAt()
    .setExpirationTime('5m')
    .sign(privateKey)
}

const verify = (t: string) => verifyLawflowIdToken(t, { expectedNonce: 'n-1', getKey: jwks, settings: SETTINGS })

function json(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } })
}

const discoveryDoc = {
  issuer: SETTINGS.authority,
  authorization_endpoint: `${SETTINGS.authority}/authorize`,
  token_endpoint: `${SETTINGS.authority}/token`,
  jwks_uri: `${SETTINGS.authority}/jwks`,
  end_session_endpoint: `${SETTINGS.authority}/logout`,
}

describe('Entrar com LawFlow: pedido e token de identidade', () => {
  it('pede um código com PKCE S256 ao fornecedor indicado pela descoberta', async () => {
    const fetchFake = vi.fn(async () => json(200, discoveryDoc)) as unknown as typeof fetch
    const url = new URL(await buildLawflowAuthorizeURL({ state: 's', nonce: 'n', codeVerifier: 'v'.repeat(64) }, { fetch: fetchFake, settings: SETTINGS }))

    expect(url.origin + url.pathname).toBe(`${SETTINGS.authority}/authorize`)
    expect(url.searchParams.get('client_id')).toBe(SETTINGS.clientId)
    expect(url.searchParams.get('code_challenge_method')).toBe('S256')
    expect(url.searchParams.get('code_challenge')).toMatch(/^[A-Za-z0-9_-]{43}$/)
    expect(url.searchParams.get('redirect_uri')).toMatch(/\/auth\/callback\/lawflow$/)
  })

  it('recusa uma descoberta de outro emissor', async () => {
    const fetchFake = vi.fn(async () => json(200, { ...discoveryDoc, issuer: 'http://evil.test' })) as unknown as typeof fetch
    await expect(buildLawflowAuthorizeURL({ state: 's', nonce: 'n', codeVerifier: 'v' }, { fetch: fetchFake, settings: SETTINGS })).rejects.toThrow(LawflowError)
  })

  it('aceita o token de identidade e devolve o sub e o email em minúsculas', async () => {
    await expect(verify(await idToken())).resolves.toEqual({ sub: 'local-socia', email: 'sofia@exemplo.pt', name: 'Sofia Martins' })
  })

  it('recusa outro nonce, outra audiência, outro emissor e um token de acesso', async () => {
    await expect(verify(await idToken({ nonce: 'outro' }))).rejects.toMatchObject({ code: 'nonce' })
    await expect(verify(await idToken({}, { aud: 'lawflow-web' }))).rejects.toMatchObject({ code: 'id_token_invalid' })
    await expect(verify(await idToken({}, { iss: 'http://evil.test' }))).rejects.toMatchObject({ code: 'id_token_invalid' })
    await expect(verify(await idToken({ token_use: 'access' }))).rejects.toMatchObject({ code: 'id_token_invalid' })
  })
})

describe('Entrar com LawFlow: perfil do LexVision', () => {
  it('converte os perfis do LexVision; com vários, vale o mais alto', () => {
    expect(perfilFromLexvision(['PARTNER'], false)).toBe('socio')
    expect(perfilFromLexvision(['LAWYER'], false)).toBe('advogado')
    expect(perfilFromLexvision(['TRAINEE'], false)).toBe('advogado')
    for (const r of ['PARALEGAL', 'ADMINISTRATIVE', 'FINANCE', 'COMPLIANCE', 'SYSTEM_ADMIN']) {
      expect(perfilFromLexvision([r], false)).toBe('assistente')
    }
    expect(perfilFromLexvision(['SYSTEM_ADMIN', 'LAWYER', 'PARTNER'], false)).toBe('socio')
    expect(perfilFromLexvision(['LAWYER'], true)).toBe('admin')
  })

  it('não dá perfil a quem só é cliente do Portal ou não tem perfis', () => {
    expect(perfilFromLexvision(['CLIENT_GUEST'], false)).toBeNull()
    expect(perfilFromLexvision([], false)).toBeNull()
  })

  it('lê GET /me no escritório ligado ao website, com o token no cabeçalho', async () => {
    const fetchFake = vi.fn(async () => json(200, { roles: ['PARTNER'], platformAdmin: false, user: { email: 'a@b.pt', displayName: 'A' } }))
    const result = await fetchLexvisionMe('tok', TENANT, { fetch: fetchFake as unknown as typeof fetch, settings: SETTINGS })

    expect(result).toEqual({ ok: true, me: { roles: ['PARTNER'], platformAdmin: false, email: 'a@b.pt', displayName: 'A' } })
    const [url, init] = fetchFake.mock.calls[0] as unknown as [string, RequestInit]
    expect(url).toBe('http://localhost:8080/api/v1/me')
    expect((init.headers as Record<string, string>).authorization).toBe('Bearer tok')
    expect((init.headers as Record<string, string>)['x-tenant-id']).toBe(TENANT)
  })

  it('lê as funcionalidades da pessoa (só códigos) e ignora o que não reconhece', async () => {
    const fetchFake = vi.fn(async () =>
      json(200, {
        features: [
          { code: 'crm.clients', module: 'CRM', canOpen: true },
          { code: 'crm.conflicts', module: 'CRM', canOpen: false },
          { code: 'x', module: 'OUTRO', canOpen: true },
        ],
      }),
    )
    const result = await fetchLexvisionEntitlements('tok', TENANT, { fetch: fetchFake as unknown as typeof fetch, settings: SETTINGS })

    expect(result).toEqual({
      ok: true,
      features: [
        { code: 'crm.clients', module: 'CRM', canOpen: true },
        { code: 'crm.conflicts', module: 'CRM', canOpen: false },
      ],
    })
    const [url, init] = fetchFake.mock.calls[0] as unknown as [string, RequestInit]
    expect(url).toBe('http://localhost:8080/api/v1/me/entitlements')
    expect((init.headers as Record<string, string>)['x-tenant-id']).toBe(TENANT)
  })

  it('distingue sessão terminada (401) de falta de acesso (403)', async () => {
    const f401 = vi.fn(async () => json(401, {})) as unknown as typeof fetch
    const f403 = vi.fn(async () => json(403, {})) as unknown as typeof fetch
    await expect(fetchLexvisionMe('t', TENANT, { fetch: f401, settings: SETTINGS })).resolves.toEqual({ ok: false, reason: 'revoked' })
    await expect(fetchLexvisionMe('t', TENANT, { fetch: f403, settings: SETTINGS })).resolves.toEqual({ ok: false, reason: 'denied' })
    await expect(fetchLexvisionEntitlements('t', TENANT, { fetch: f401, settings: SETTINGS })).resolves.toEqual({ ok: false, reason: 'revoked' })
  })

  it('uma renovação recusada devolve null', async () => {
    const fetchFake = vi.fn(async (url: string) =>
      url.endsWith('/.well-known/openid-configuration') ? json(200, discoveryDoc) : json(400, { error: 'invalid_grant' }),
    ) as unknown as typeof fetch
    await expect(refreshLawflowToken('rt', { fetch: fetchFake, settings: SETTINGS })).resolves.toBeNull()
  })
})

describe('Entrar com LawFlow: verificação de 60 em 60 segundos', () => {
  const tokens = { accessToken: 'at-1', refreshToken: 'rt-1' }
  const socio = { ok: true as const, me: { roles: ['PARTNER'], platformAdmin: false, email: 'a@b.pt', displayName: null } }
  const features = [{ code: 'erp.deadlines', module: 'ERP' as const, canOpen: true }]
  const entitled = () => vi.fn().mockResolvedValue({ ok: true, features })
  const checkerOf = (deps: Partial<Parameters<typeof createLawflowChecker>[0]>) =>
    createLawflowChecker({ fetchMe: vi.fn().mockResolvedValue(socio), fetchEntitlements: entitled(), refresh: vi.fn(), ...deps })

  it('pergunta no máximo uma vez por minuto; o perfil e as funcionalidades seguem o LexVision', async () => {
    let now = 1_000_000
    const fetchMe = vi.fn().mockResolvedValue(socio)
    const fetchEntitlements = entitled()
    const checker = checkerOf({ fetchMe, fetchEntitlements, now: () => now })

    await expect(checker.check('k', tokens, TENANT)).resolves.toEqual({ ok: true, perfil: 'socio', funcionalidades: features })
    now += 30_000
    await checker.check('k', tokens, TENANT)
    expect(fetchMe).toHaveBeenCalledTimes(1)
    expect(fetchEntitlements).toHaveBeenCalledWith('at-1', TENANT)

    fetchMe.mockResolvedValue({ ok: true, me: { ...socio.me, roles: ['LAWYER'] } })
    fetchEntitlements.mockResolvedValue({ ok: true, features: [] })
    now += 31_000
    await expect(checker.check('k', tokens, TENANT)).resolves.toEqual({ ok: true, perfil: 'advogado', funcionalidades: [] })
    expect(fetchMe).toHaveBeenCalledTimes(2)
  })

  it('pergunta de novo logo que o website é ligado a outro escritório', async () => {
    const fetchMe = vi.fn().mockResolvedValue(socio)
    const checker = checkerOf({ fetchMe })
    const OUTRO = '22222222-2222-2222-2222-222222222222'

    await checker.check('k', tokens, TENANT)
    fetchMe.mockResolvedValue({ ok: false, reason: 'denied' })
    await expect(checker.check('k', tokens, OUTRO)).resolves.toEqual({ ok: false })
    expect(fetchMe).toHaveBeenLastCalledWith('at-1', OUTRO)
  })

  it('com o token de acesso expirado, renova-o e guarda o novo só na memória', async () => {
    const fetchMe = vi.fn().mockResolvedValueOnce({ ok: false, reason: 'revoked' }).mockResolvedValue(socio)
    const fetchEntitlements = entitled()
    const refresh = vi.fn().mockResolvedValue('at-2')
    const checker = checkerOf({ fetchMe, fetchEntitlements, refresh })

    await expect(checker.check('k', tokens, TENANT)).resolves.toMatchObject({ ok: true, perfil: 'socio' })
    expect(refresh).toHaveBeenCalledWith('rt-1')
    expect(fetchMe).toHaveBeenLastCalledWith('at-2', TENANT)
    expect(fetchEntitlements).toHaveBeenCalledWith('at-2', TENANT)
    expect(checker.accessToken('k')).toBe('at-2')
  })

  it('quem saiu em todo o lado, perdeu o acesso ou ficou sem resposta do LexVision não entra', async () => {
    const revoked = checkerOf({ fetchMe: vi.fn().mockResolvedValue({ ok: false, reason: 'revoked' }), refresh: vi.fn().mockResolvedValue(null) })
    await expect(revoked.check('k', tokens, TENANT)).resolves.toEqual({ ok: false })

    const denied = checkerOf({ fetchMe: vi.fn().mockResolvedValue({ ok: false, reason: 'denied' }) })
    await expect(denied.check('k', tokens, TENANT)).resolves.toEqual({ ok: false })

    const guest = checkerOf({ fetchMe: vi.fn().mockResolvedValue({ ok: true, me: { ...socio.me, roles: ['CLIENT_GUEST'] } }) })
    await expect(guest.check('k', tokens, TENANT)).resolves.toEqual({ ok: false })

    const down = checkerOf({ fetchMe: vi.fn().mockRejectedValue(new Error('ECONNREFUSED')) })
    await expect(down.check('k', tokens, TENANT)).resolves.toEqual({ ok: false })

    // Sem as funcionalidades, também não (falha fechada).
    const noFeatures = checkerOf({ fetchEntitlements: vi.fn().mockRejectedValue(new Error('HTTP 500')) })
    await expect(noFeatures.check('k', tokens, TENANT)).resolves.toEqual({ ok: false })
  })
})

describe('Menus CRM e ERP (fase 4)', () => {
  const WEB = 'http://localhost:5173'

  it('mostra só o que a pessoa pode abrir e o site conhece, por grupo e por ordem alfabética', () => {
    const grupos = gruposLawflow(
      [
        { code: 'erp.tasks', module: 'ERP', canOpen: true },
        { code: 'erp.deadlines', module: 'ERP', canOpen: true },
        { code: 'crm.conflicts', module: 'CRM', canOpen: false },
        { code: 'crm.clients', module: 'CRM', canOpen: true },
        { code: 'erp.futuro', module: 'ERP', canOpen: true },
      ],
      WEB,
      TENANT,
    )

    expect(grupos.map((g) => [g.rotulo, g.itens.map((i) => i.rotulo)])).toEqual([
      ['CRM', ['Clientes']],
      ['ERP', ['Prazos', 'Tarefas']],
    ])
    expect(grupos[1].itens[0]).toMatchObject({ href: `${WEB}/abrir/erp.deadlines?escritorio=${TENANT}`, externo: true })
  })

  it('não mostra um grupo sem entradas', () => {
    expect(gruposLawflow([{ code: 'crm.conflicts', module: 'CRM', canOpen: false }], WEB, TENANT)).toEqual([])
  })

  it('a ligação leva só o código e o escritório (nenhum token)', () => {
    expect(ligacaoLawflow(WEB, 'crm.clients', TENANT)).toBe(`${WEB}/abrir/crm.clients?escritorio=${TENANT}`)
  })

  it('o escritório ligado é um UUID, guardado em minúsculas', () => {
    expect(normalizarEscritorio(` ${TENANT.toUpperCase()} `)).toBe(TENANT)
    expect(normalizarEscritorio('TENANT-A')).toBeNull()
    expect(normalizarEscritorio('')).toBeNull()
    expect(normalizarEscritorio(null)).toBeNull()
  })
})

describe('Entrar com LawFlow: cookie cifrado', () => {
  it('guarda os tokens cifrados e devolve-os só com a chave certa', async () => {
    const refreshToken = 'renovacao-secreta-0123456789'
    const sealed = await sealLawflowCookie({ accessToken: 'at', refreshToken, sub: 'local-socia' }, SECRET)

    expect(sealed).not.toContain(refreshToken)
    expect(sealed).not.toContain(Buffer.from(refreshToken).toString('base64url').slice(0, 12))
    expect(sealed.split('.')).toHaveLength(5)
    await expect(openLawflowCookie(sealed, SECRET)).resolves.toEqual({ accessToken: 'at', refreshToken, sub: 'local-socia' })
    await expect(openLawflowCookie(sealed, `${SECRET}-outro`)).resolves.toBeNull()
    await expect(openLawflowCookie(`${sealed.slice(0, -4)}AAAA`, SECRET)).resolves.toBeNull()
  })

  it('a chave da verificação nunca é o token em claro', () => {
    const key = lawflowSessionKey({ accessToken: 'at', refreshToken: 'rt-secreto', sub: 's' })
    expect(key).toMatch(/^[0-9a-f]{64}$/)
    expect(key).not.toContain('rt-secreto')
  })
})

describe('Entrar com LawFlow: associação da conta', () => {
  const org: OrgRecord = { id: 1, ativo: true, permitirLogin: true }

  function store(over: Partial<LawflowIdentityStore> = {}): LawflowIdentityStore & { created: unknown[] } {
    const created: unknown[] = []
    return {
      created,
      findUserByLawflowSub: async () => null,
      findUserByEmail: async () => null,
      findOrgById: async () => org,
      findOfficeOrg: async () => org,
      createLawflowUser: async (data) => {
        created.push(data)
        return { id: 9, email: data.email, organizacao: data.organizacao, lawflowSub: data.sub } as UserRecord
      },
      ...over,
    }
  }
  const identity = { sub: 'local-socia', email: 'Sofia@Exemplo.pt', name: 'Sofia Martins', perfil: 'socio' }

  it('cria a conta no primeiro login, interna, com o perfil do LexVision', async () => {
    const s = store()
    const result = await resolveLawflowIdentity(s, identity)

    expect(result).toMatchObject({ ok: true, created: true })
    expect(s.created).toEqual([{ sub: 'local-socia', email: 'sofia@exemplo.pt', nome: 'Sofia Martins', perfil: 'socio', organizacao: 1 }])
  })

  it('encontra a conta pelo sub nos logins seguintes', async () => {
    const known: UserRecord = { id: 3, email: 'outro@exemplo.pt', organizacao: 1, lawflowSub: 'local-socia' }
    const result = await resolveLawflowIdentity(store({ findUserByLawflowSub: async () => known }), identity)
    expect(result).toEqual({ ok: true, user: known, created: false })
  })

  it('um email igual nunca liga contas', async () => {
    const byEmail: UserRecord = { id: 4, email: 'sofia@exemplo.pt', organizacao: 1, googleSub: 'g-1' }
    const s = store({ findUserByEmail: async () => byEmail })
    await expect(resolveLawflowIdentity(s, identity)).resolves.toEqual({ ok: false, reason: 'identity_conflict' })
    expect(s.created).toEqual([])
  })

  it('recusa uma conta desativada ou uma organização sem login', async () => {
    const inactive: UserRecord = { id: 3, email: 'a@b.pt', organizacao: 1, lawflowSub: 'local-socia', ativo: false }
    await expect(resolveLawflowIdentity(store({ findUserByLawflowSub: async () => inactive }), identity)).resolves.toEqual({ ok: false, reason: 'user_inactive' })
    const closed = { ...org, permitirLogin: false }
    await expect(resolveLawflowIdentity(store({ findOfficeOrg: async () => closed }), identity)).resolves.toEqual({ ok: false, reason: 'tenant_not_allowed' })
  })
})
