/**
 * Implementação do IdentityStore sobre a Local API do Payload.
 * Corre só no servidor, com overrideAccess: o login acontece antes de existir
 * um utilizador autenticado.
 */
import { randomBytes } from 'node:crypto'

import type { Payload } from 'payload'

import { env } from '@/lib/env'

import type { GoogleIdentityStore, IdentityStore, LawflowIdentityStore, OrgRecord, UserRecord } from './link'

export function payloadIdentityStore(payload: Payload): IdentityStore {
  return {
    async findOrgByTenant(tid) {
      const res = await payload.find({
        collection: 'organizacoes',
        where: { entraTenantId: { equals: tid } },
        limit: 1,
        depth: 0,
        overrideAccess: true,
      })
      return (res.docs[0] as OrgRecord | undefined) ?? null
    },
    async findUserByIdentity(oid, tid) {
      const res = await payload.find({
        collection: 'users',
        where: { and: [{ entraOid: { equals: oid } }, { entraTid: { equals: tid } }] },
        limit: 1,
        depth: 0,
        overrideAccess: true,
      })
      return (res.docs[0] as UserRecord | undefined) ?? null
    },
    async findUserByEmail(email) {
      const res = await payload.find({
        collection: 'users',
        where: { email: { equals: email.toLowerCase() } },
        limit: 2,
        depth: 0,
        overrideAccess: true,
      })
      // Emails são únicos no Payload; dois resultados significariam dados corrompidos.
      return res.docs.length === 1 ? (res.docs[0] as UserRecord) : null
    },
    async linkIdentity(userId, oid, tid) {
      return (await payload.update({
        collection: 'users',
        id: userId,
        data: { entraOid: oid, entraTid: tid },
        depth: 0,
        overrideAccess: true,
        context: { auditEvent: 'conta_associada' },
      })) as UserRecord
    },
  }
}

/** O mesmo, para o login com Google (identidade pelo "sub" da conta Google). */
export function payloadGoogleStore(payload: Payload): GoogleIdentityStore {
  const base = payloadIdentityStore(payload)
  return {
    findUserByEmail: base.findUserByEmail,
    async findOrgById(id) {
      const org = await payload
        .findByID({ collection: 'organizacoes', id, depth: 0, overrideAccess: true })
        .catch(() => null)
      return (org as OrgRecord | null) ?? null
    },
    async findUserByGoogleSub(sub) {
      const res = await payload.find({
        collection: 'users',
        where: { googleSub: { equals: sub } },
        limit: 1,
        depth: 0,
        overrideAccess: true,
      })
      return (res.docs[0] as UserRecord | undefined) ?? null
    },
    async linkGoogle(userId, sub) {
      return (await payload.update({
        collection: 'users',
        id: userId,
        data: { googleSub: sub },
        depth: 0,
        overrideAccess: true,
        context: { auditEvent: 'conta_associada' },
      })) as UserRecord
    },
  }
}

/** Entrar com LawFlow: identidade pelo "sub" do LawFlow; a conta é criada no primeiro login. */
export function payloadLawflowStore(payload: Payload): LawflowIdentityStore {
  const google = payloadGoogleStore(payload)
  return {
    findUserByEmail: google.findUserByEmail,
    findOrgById: google.findOrgById,
    async findUserByLawflowSub(sub) {
      const res = await payload.find({
        collection: 'users',
        where: { lawflowSub: { equals: sub } },
        limit: 1,
        depth: 0,
        overrideAccess: true,
      })
      return (res.docs[0] as UserRecord | undefined) ?? null
    },
    async findOfficeOrg() {
      const res = await payload.find({
        collection: 'organizacoes',
        where: { tipo: { equals: 'escritorio' } },
        sort: 'createdAt',
        limit: 1,
        depth: 0,
        overrideAccess: true,
      })
      return (res.docs[0] as OrgRecord | undefined) ?? null
    },
    async createLawflowUser({ sub, email, nome, perfil, organizacao }) {
      return (await payload.create({
        collection: 'users',
        data: {
          nome,
          email,
          perfil: perfil as 'admin' | 'socio' | 'advogado' | 'assistente',
          tipo: 'interno',
          organizacao: organizacao as number,
          acessoBackoffice: true,
          modulos: [],
          ativo: true,
          lawflowSub: sub,
          // Com o login por palavra-passe ligado (desenvolvimento, pré-produção) o Payload exige uma:
          // uma aleatória que ninguém conhece. A pessoa entra sempre com o LawFlow.
          ...(env.allowLocalLogin ? { password: randomBytes(32).toString('base64url') } : {}),
        },
        depth: 0,
        overrideAccess: true,
        context: { auditEvent: 'conta_criada_lawflow' },
      })) as UserRecord
    },
  }
}

export async function isTenantAllowed(payload: Payload, tid: string): Promise<boolean> {
  const org = await payloadIdentityStore(payload).findOrgByTenant(tid)
  return Boolean(org?.ativo && org.permitirLogin)
}
