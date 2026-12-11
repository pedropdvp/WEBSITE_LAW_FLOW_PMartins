import { describe, expect, it } from 'vitest'

import type { EntraIdentity } from './entra'
import { resolveIdentity, type IdentityStore, type OrgRecord, type UserRecord } from './link'

const TENANT = 'tenant-exemplo'
const ORG: OrgRecord = { id: 1, ativo: true, permitirLogin: true, dominiosPermitidos: [{ dominio: 'escritorio-exemplo.pt' }] }

function store(users: UserRecord[], org: OrgRecord | null = ORG) {
  const linked: UserRecord['id'][] = []
  const s: IdentityStore = {
    findOrgByTenant: async (tid) => (tid === TENANT ? org : null),
    findUserByIdentity: async (oid, tid) => users.find((u) => u.entraOid === oid && u.entraTid === tid) ?? null,
    findUserByEmail: async (email) => users.find((u) => u.email === email) ?? null,
    linkIdentity: async (id, oid, tid) => {
      linked.push(id)
      const u = users.find((x) => x.id === id)!
      Object.assign(u, { entraOid: oid, entraTid: tid })
      return u
    },
  }
  return { s, linked }
}

const id = (over: Partial<EntraIdentity> = {}): EntraIdentity => ({
  oid: 'oid-laura',
  tid: TENANT,
  email: 'rui@escritorio-exemplo.pt',
  name: 'Laura',
  amr: [],
  ...over,
})

const laura = (over: Partial<UserRecord> = {}): UserRecord => ({
  id: 10,
  email: 'rui@escritorio-exemplo.pt',
  ativo: true,
  tipo: 'interno',
  organizacao: 1,
  ...over,
})

describe('resolveIdentity', () => {
  it('associa no primeiro login uma conta registada pelo sócio', async () => {
    const { s, linked } = store([laura()])
    const r = await resolveIdentity(s, id())
    expect(r).toMatchObject({ ok: true, linked: true })
    expect(linked).toEqual([10])
  })

  it('reconhece logins seguintes pelo oid, mesmo que o email mude', async () => {
    const { s, linked } = store([laura({ entraOid: 'oid-laura', entraTid: TENANT })])
    const r = await resolveIdentity(s, id({ email: 'rui.costa@escritorio-exemplo.pt' }))
    expect(r).toMatchObject({ ok: true, linked: false })
    expect(linked).toEqual([])
  })

  it('não cria contas: email desconhecido fica sem acesso', async () => {
    const { s } = store([])
    expect(await resolveIdentity(s, id())).toEqual({ ok: false, reason: 'user_not_registered' })
  })

  it('não reassocia uma conta já ligada a outra identidade Microsoft', async () => {
    const { s, linked } = store([laura({ entraOid: 'oid-antigo', entraTid: TENANT })])
    expect(await resolveIdentity(s, id({ oid: 'oid-novo' }))).toEqual({ ok: false, reason: 'identity_conflict' })
    expect(linked).toEqual([])
  })

  it('recusa conta desativada', async () => {
    const { s } = store([laura({ ativo: false, entraOid: 'oid-laura', entraTid: TENANT })])
    expect(await resolveIdentity(s, id())).toEqual({ ok: false, reason: 'user_inactive' })
  })

  it('recusa domínio de email não autorizado', async () => {
    const { s } = store([laura({ email: 'rui@gmail.com' })])
    expect(await resolveIdentity(s, id({ email: 'rui@gmail.com' }))).toEqual({ ok: false, reason: 'domain_not_allowed' })
  })

  it('recusa inquilino desconhecido ou com login desligado', async () => {
    expect(await resolveIdentity(store([laura()]).s, id({ tid: 'outro' }))).toEqual({ ok: false, reason: 'tenant_not_allowed' })
    const off = store([laura()], { ...ORG, permitirLogin: false })
    expect(await resolveIdentity(off.s, id())).toEqual({ ok: false, reason: 'tenant_not_allowed' })
  })

  it('recusa utilizador de outra organização', async () => {
    const { s } = store([laura({ organizacao: 2 })])
    expect(await resolveIdentity(s, id())).toEqual({ ok: false, reason: 'org_mismatch' })
  })

  describe('convidados (contas externas convidadas no Entra)', () => {
    const comConvidado = { ...ORG, emailsConvidados: [{ email: 'pedro@gmail.com' }] }
    const pedro = (over: Partial<UserRecord> = {}) => laura({ id: 20, email: 'pedro@gmail.com', ...over })

    it('aceita um email da lista de convidados, fora dos domínios do escritório', async () => {
      const { s, linked } = store([pedro()], comConvidado)
      const r = await resolveIdentity(s, id({ oid: 'oid-pedro', email: 'Pedro@Gmail.com' }))
      expect(r).toMatchObject({ ok: true, linked: true })
      expect(linked).toEqual([20])
    })

    it('a lista é por endereço: outro Gmail continua recusado', async () => {
      const { s } = store([pedro({ email: 'outro@gmail.com' })], comConvidado)
      expect(await resolveIdentity(s, id({ email: 'outro@gmail.com' }))).toEqual({ ok: false, reason: 'domain_not_allowed' })
    })

    it('convidado sem conta registada pelo sócio não entra', async () => {
      const { s } = store([], comConvidado)
      expect(await resolveIdentity(s, id({ email: 'pedro@gmail.com' }))).toEqual({ ok: false, reason: 'user_not_registered' })
    })

    it('convidado de outro inquilino não entra', async () => {
      const { s } = store([pedro()], comConvidado)
      expect(await resolveIdentity(s, id({ tid: 'outro', email: 'pedro@gmail.com' }))).toEqual({ ok: false, reason: 'tenant_not_allowed' })
    })
  })

  it('organização sem domínios não deixa entrar ninguém', async () => {
    const { s } = store([laura()], { ...ORG, dominiosPermitidos: [] })
    expect(await resolveIdentity(s, id())).toEqual({ ok: false, reason: 'domain_not_allowed' })
  })
})
