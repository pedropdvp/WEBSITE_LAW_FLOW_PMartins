import { createLocalJWKSet, exportJWK, generateKeyPair, SignJWT, type JWK } from 'jose'
import { beforeAll, describe, expect, it } from 'vitest'

import { GoogleError, verifyGoogleIdToken } from './google'
import { resolveGoogleIdentity, type GoogleIdentityStore, type OrgRecord, type UserRecord } from './link'

const CLIENT = '123-abc.apps.googleusercontent.com'

let privateKey: CryptoKey
let jwks: ReturnType<typeof createLocalJWKSet>

beforeAll(async () => {
  const pair = await generateKeyPair('RS256')
  privateKey = pair.privateKey as CryptoKey
  const jwk: JWK = { ...(await exportJWK(pair.publicKey)), kid: 'g1', alg: 'RS256', use: 'sig' }
  jwks = createLocalJWKSet({ keys: [jwk] })
})

async function token(overrides: Record<string, unknown> = {}, opts: { aud?: string; iss?: string; exp?: string } = {}) {
  return new SignJWT({ nonce: 'n-1', email: 'Rui.Costa@Gmail.com', email_verified: true, name: 'Rui Costa', ...overrides })
    .setProtectedHeader({ alg: 'RS256', kid: 'g1' })
    .setSubject((overrides.sub as string) ?? '1098765432109876543')
    .setIssuer(opts.iss ?? 'https://accounts.google.com')
    .setAudience(opts.aud ?? CLIENT)
    .setIssuedAt()
    .setExpirationTime(opts.exp ?? '5m')
    .sign(privateKey)
}

const verify = (t: string) => verifyGoogleIdToken(t, { expectedNonce: 'n-1', clientId: CLIENT, getKey: jwks })

const codigo = async (p: Promise<unknown>) => {
  try {
    await p
    return 'ok'
  } catch (e) {
    return e instanceof GoogleError ? e.code : 'other'
  }
}

describe('verifyGoogleIdToken', () => {
  it('aceita um token válido da Google e normaliza o email', async () => {
    expect(await verify(await token())).toEqual({ sub: '1098765432109876543', email: 'rui.costa@gmail.com', name: 'Rui Costa' })
  })

  it('aceita os dois emissores da Google', async () => {
    expect(await codigo(verify(await token({}, { iss: 'accounts.google.com' })))).toBe('ok')
  })

  it('recusa outra aplicação, outro emissor, token expirado, nonce errado e email por verificar', async () => {
    expect(await codigo(verify(await token({}, { aud: 'outra-app' })))).toBe('id_token_invalid')
    expect(await codigo(verify(await token({}, { iss: 'https://evil.example' })))).toBe('id_token_invalid')
    expect(await codigo(verify(await token({}, { exp: '-10m' })))).toBe('id_token_invalid')
    expect(await codigo(verify(await token({ nonce: 'outro' })))).toBe('nonce')
    expect(await codigo(verify(await token({ email_verified: false })))).toBe('email_not_verified')
  })

  it('recusa um token assinado com outra chave', async () => {
    const outra = await generateKeyPair('RS256')
    const t = await new SignJWT({ nonce: 'n-1', email: 'x@gmail.com', email_verified: true })
      .setProtectedHeader({ alg: 'RS256', kid: 'g1' })
      .setSubject('1')
      .setIssuer('https://accounts.google.com')
      .setAudience(CLIENT)
      .setIssuedAt()
      .setExpirationTime('5m')
      .sign(outra.privateKey)
    expect(await codigo(verify(t))).toBe('id_token_invalid')
  })
})

describe('resolveGoogleIdentity', () => {
  const ORG: OrgRecord = { id: 1, ativo: true, permitirLogin: true }

  function store(users: UserRecord[], org: OrgRecord | null = ORG) {
    const ligados: UserRecord['id'][] = []
    const s: GoogleIdentityStore = {
      findOrgById: async (id) => (org && String(id) === String(org.id) ? org : null),
      findUserByGoogleSub: async (sub) => users.find((u) => u.googleSub === sub) ?? null,
      findUserByEmail: async (email) => users.find((u) => u.email === email) ?? null,
      linkGoogle: async (id, sub) => {
        ligados.push(id)
        const u = users.find((x) => x.id === id)!
        u.googleSub = sub
        return u
      },
    }
    return { s, ligados }
  }

  const laura = (): UserRecord => ({ id: 7, email: 'rui@gmail.com', organizacao: 1, ativo: true })

  it('liga a conta registada pelo sócio no primeiro login e reconhece-a depois pelo sub', async () => {
    const users = [laura()]
    const { s, ligados } = store(users)
    expect(await resolveGoogleIdentity(s, { sub: 'g-1', email: 'Rui@Gmail.com' })).toMatchObject({ ok: true, linked: true })
    expect(ligados).toEqual([7])
    // Mesmo que a pessoa mude o email na Google, o sub continua a identificá-la.
    expect(await resolveGoogleIdentity(s, { sub: 'g-1', email: 'outro@gmail.com' })).toMatchObject({ ok: true, linked: false })
  })

  it('não cria contas: email não registado fica de fora', async () => {
    const { s } = store([laura()])
    expect(await resolveGoogleIdentity(s, { sub: 'g-9', email: 'desconhecido@gmail.com' })).toEqual({ ok: false, reason: 'user_not_registered' })
  })

  it('não religa uma conta já ligada a outra conta Google', async () => {
    const { s } = store([{ ...laura(), googleSub: 'g-1' }])
    expect(await resolveGoogleIdentity(s, { sub: 'g-2', email: 'rui@gmail.com' })).toEqual({ ok: false, reason: 'identity_conflict' })
  })

  it('recusa contas desativadas e organizações sem login', async () => {
    expect(await resolveGoogleIdentity(store([{ ...laura(), ativo: false }]).s, { sub: 'g-1', email: 'rui@gmail.com' })).toEqual({ ok: false, reason: 'user_inactive' })
    expect(await resolveGoogleIdentity(store([laura()], { ...ORG, permitirLogin: false }).s, { sub: 'g-1', email: 'rui@gmail.com' })).toEqual({
      ok: false,
      reason: 'tenant_not_allowed',
    })
  })
})
