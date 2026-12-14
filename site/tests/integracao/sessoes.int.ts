import config from '@payload-config'
import { NextRequest } from 'next/server'
import { getPayload, type Payload } from 'payload'
import { beforeAll, describe, expect, it } from 'vitest'

import { GET } from '@/app/(auth)/auth/logout/route'

/** AUTH-02 e AUTH-01: revogar o acesso corta as sessões por palavra-passe; palavras-passe curtas são recusadas. */

const PALAVRA = 'palavra-passe-de-teste-1'
let payload: Payload
let organizacao: number
let n = 0

async function criar(password = PALAVRA) {
  const email = `pessoa-${Date.now()}-${++n}@escritorio.example`
  const u = await payload.create({
    collection: 'users',
    data: { nome: 'Pessoa de teste', email, password, perfil: 'advogado', tipo: 'interno', organizacao, ativo: true },
    overrideAccess: true,
  })
  return { id: u.id, email }
}
const entrar = async (email: string) => (await payload.login({ collection: 'users', data: { email, password: PALAVRA } })).token!
const quem = async (token: string) => (await payload.auth({ headers: new Headers({ Authorization: `JWT ${token}` }) })).user

beforeAll(async () => {
  payload = await getPayload({ config })
  const org = await payload.create({ collection: 'organizacoes', data: { nome: `Escritório de teste ${Date.now()}`, tipo: 'escritorio', ativo: true, permitirLogin: true }, overrideAccess: true })
  organizacao = org.id
})

describe('Sessões por palavra-passe', () => {
  it('a sessão vale enquanto a conta está ativa', async () => {
    const p = await criar()
    expect((await quem(await entrar(p.email)))?.id).toBe(p.id)
  })

  it('desativar a conta corta a sessão aberta e impede novo login', async () => {
    const p = await criar()
    const token = await entrar(p.email)
    await payload.update({ collection: 'users', id: p.id, data: { ativo: false }, overrideAccess: true })
    expect(await quem(token)).toBeNull()
    await expect(entrar(p.email)).rejects.toThrow()
  })

  it('«Terminar sessões» corta as abertas e deixa entrar de novo', async () => {
    const p = await criar()
    const antiga = await entrar(p.email)
    await payload.update({ collection: 'users', id: p.id, data: { terminarSessoes: true }, overrideAccess: true })
    expect(await quem(antiga)).toBeNull()
    expect((await quem(await entrar(p.email)))?.id).toBe(p.id)
  })

  it('recusa palavras-passe com menos de 12 caracteres, ao criar e ao alterar', async () => {
    await expect(criar('curta')).rejects.toThrow()
    const p = await criar()
    await expect(payload.update({ collection: 'users', id: p.id, data: { password: 'onze-carac1' }, overrideAccess: true })).rejects.toThrow()
  })
})

describe('Recuperação da palavra-passe', () => {
  it('também recusa uma palavra-passe curta', async () => {
    const p = await criar()
    const token = await payload.forgotPassword({ collection: 'users', data: { email: p.email }, disableEmail: true })
    await expect(payload.resetPassword({ collection: 'users', data: { token: token!, password: 'curta' }, overrideAccess: true })).rejects.toThrow()
  })
})

describe('Sair (AUTH-03)', () => {
  const sair = (token: string, origem: string) =>
    GET(new NextRequest('http://localhost:3300/auth/logout', { headers: { cookie: `payload-token=${token}`, 'sec-fetch-site': origem } }))

  it('termina a sessão no servidor: o mesmo cookie deixa de valer', async () => {
    const p = await criar()
    const token = await entrar(p.email)
    const outra = await entrar(p.email)
    await sair(token, 'same-origin')
    expect(await quem(token)).toBeNull()
    // Os outros dispositivos da pessoa continuam.
    expect((await quem(outra))?.id).toBe(p.id)
  })

  it('uma ligação noutro site não termina a sessão', async () => {
    const p = await criar()
    const token = await entrar(p.email)
    const r = await sair(token, 'cross-site')
    expect(r.cookies.get('payload-token')).toBeUndefined()
    expect((await quem(token))?.id).toBe(p.id)
  })
})
