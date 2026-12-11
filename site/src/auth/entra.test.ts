import { createLocalJWKSet, exportJWK, generateKeyPair, SignJWT, type JWK } from 'jose'
import { beforeAll, describe, expect, it } from 'vitest'

import { EntraError, pkceChallenge, verifyIdToken } from './entra'

const CLIENT = '11111111-1111-1111-1111-111111111111'
const TENANT = '22222222-2222-2222-2222-222222222222'
const OTHER_TENANT = '33333333-3333-3333-3333-333333333333'

let privateKey: CryptoKey
let jwks: ReturnType<typeof createLocalJWKSet>

beforeAll(async () => {
  const pair = await generateKeyPair('RS256')
  privateKey = pair.privateKey as CryptoKey
  const jwk: JWK = { ...(await exportJWK(pair.publicKey)), kid: 'k1', alg: 'RS256', use: 'sig' }
  jwks = createLocalJWKSet({ keys: [jwk] })
})

async function token(overrides: Record<string, unknown> = {}, opts: { exp?: string; aud?: string } = {}) {
  const tid = (overrides.tid as string) ?? TENANT
  return new SignJWT({
    tid,
    oid: 'oid-1',
    nonce: 'n-1',
    preferred_username: 'Rui.Costa@Escritorio-Exemplo.pt',
    name: 'Rui Costa',
    ...overrides,
  })
    .setProtectedHeader({ alg: 'RS256', kid: 'k1' })
    .setIssuer((overrides.iss as string) ?? `https://login.microsoftonline.com/${tid}/v2.0`)
    .setAudience(opts.aud ?? CLIENT)
    .setIssuedAt()
    .setExpirationTime(opts.exp ?? '5m')
    .sign(privateKey)
}

const verify = (t: string, allowed = [TENANT]) =>
  verifyIdToken(t, {
    expectedNonce: 'n-1',
    clientId: CLIENT,
    getKey: jwks,
    isTenantAllowed: (tid) => allowed.includes(tid),
  })

const code = async (p: Promise<unknown>) => {
  try {
    await p
    return 'ok'
  } catch (e) {
    return e instanceof EntraError ? e.code : 'other'
  }
}

describe('verifyIdToken', () => {
  it('aceita um token válido do inquilino autorizado e normaliza o email', async () => {
    const id = await verify(await token())
    expect(id).toMatchObject({ oid: 'oid-1', tid: TENANT, email: 'rui.costa@escritorio-exemplo.pt' })
  })

  it('recusa outra organização (inquilino não autorizado)', async () => {
    expect(await code(verify(await token({ tid: OTHER_TENANT })))).toBe('tenant_not_allowed')
  })

  it('recusa um emissor que não corresponde ao inquilino', async () => {
    expect(await code(verify(await token({ iss: `https://login.microsoftonline.com/${OTHER_TENANT}/v2.0` })))).toBe('issuer')
  })

  it('recusa nonce diferente (reutilização de resposta)', async () => {
    expect(await code(verify(await token({ nonce: 'outro' })))).toBe('nonce')
  })

  it('recusa token para outra aplicação', async () => {
    expect(await code(verify(await token({}, { aud: 'outra-app' })))).toBe('id_token_invalid')
  })

  it('recusa token expirado', async () => {
    expect(await code(verify(await token({}, { exp: '-10m' })))).toBe('id_token_invalid')
  })

  it('recusa token assinado com outra chave', async () => {
    const other = await generateKeyPair('RS256')
    const forged = await new SignJWT({ tid: TENANT, oid: 'x', nonce: 'n-1', preferred_username: 'a@b.pt' })
      .setProtectedHeader({ alg: 'RS256', kid: 'k1' })
      .setIssuer(`https://login.microsoftonline.com/${TENANT}/v2.0`)
      .setAudience(CLIENT)
      .setExpirationTime('5m')
      .sign(other.privateKey)
    expect(await code(verify(forged))).toBe('id_token_invalid')
  })

  it('recusa token sem oid', async () => {
    expect(await code(verify(await token({ oid: undefined })))).toBe('claims_missing')
  })
})

describe('PKCE', () => {
  it('gera o desafio S256 do exemplo da RFC 7636', async () => {
    expect(await pkceChallenge('dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk')).toBe(
      'E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM',
    )
  })
})
