import { describe, expect, it } from 'vitest'

import { readCookie, safeReturnTo, signOidcState, signSession, verifyOidcState, verifySession } from './session'

describe('sessão', () => {
  it('assina e valida', async () => {
    const t = await signSession({ sub: '7', sv: 2, amr: 'entra' })
    expect(await verifySession(t)).toEqual({ sub: '7', sv: 2, amr: 'entra' })
  })

  it('recusa sessão assinada com outro segredo', async () => {
    const t = await signSession({ sub: '7', sv: 0, amr: 'entra' }, 'outro-segredo-com-mais-de-32-caracteres!!')
    expect(await verifySession(t)).toBeNull()
  })

  it('recusa sessão adulterada', async () => {
    const t = await signSession({ sub: '7', sv: 0, amr: 'entra' })
    const [h, , s] = t.split('.')
    const forged = `${h}.${Buffer.from(JSON.stringify({ sub: '1', sv: 0, amr: 'entra' })).toString('base64url')}.${s}`
    expect(await verifySession(forged)).toBeNull()
  })

  it('um cookie de estado OIDC não serve como sessão', async () => {
    const st = await signOidcState({ state: 's', nonce: 'n', codeVerifier: 'v', returnTo: '/admin' })
    expect(await verifySession(st)).toBeNull()
    expect(await verifyOidcState(st)).toMatchObject({ state: 's', returnTo: '/admin' })
  })
})

describe('safeReturnTo', () => {
  it('aceita caminhos internos', () => {
    expect(safeReturnTo('/admin/collections/artigos')).toBe('/admin/collections/artigos')
  })
  it.each(['https://evil.example', '//evil.example', '/\\evil.example', '', null, 'admin'])(
    'troca %s por /admin',
    (v) => expect(safeReturnTo(v as string | null)).toBe('/admin'),
  )
})

describe('readCookie', () => {
  it('lê o cookie certo entre vários', () => {
    const h = new Headers({ cookie: 'a=1; lfp_session=abc.def; b=2' })
    expect(readCookie(h, 'lfp_session')).toBe('abc.def')
    expect(readCookie(h, 'zzz')).toBeUndefined()
  })
})
