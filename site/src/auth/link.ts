/**
 * Associa uma identidade Microsoft (resolveIdentity) ou Google
 * (resolveGoogleIdentity) validada ao utilizador interno correto.
 *
 * Regras:
 * - A chave da identidade é o par (oid, tid): imutável no Entra. O email serve
 *   apenas para a primeira associação de uma conta criada previamente pelo sócio.
 * - Ninguém é criado automaticamente: só entra quem o sócio registou.
 * - Uma conta já associada a outra identidade nunca é reassociada sozinha
 *   (por exemplo, se a conta Microsoft for apagada e recriada com o mesmo email).
 * - O inquilino tem de pertencer a uma organização ativa e com login permitido,
 *   e o domínio do email tem de constar dos domínios dessa organização, ou o
 *   endereço exato da lista de convidados (contas externas convidadas no Entra).
 */
import type { EntraIdentity } from './entra'

export type OrgRecord = {
  id: number | string
  ativo?: boolean | null
  permitirLogin?: boolean | null
  dominiosPermitidos?: { dominio: string }[] | null
  /** Contas externas convidadas para o inquilino (ex.: Gmail), uma a uma. */
  emailsConvidados?: { email: string }[] | null
}

export type UserRecord = {
  id: number | string
  email: string
  ativo?: boolean | null
  tipo?: 'interno' | 'externo' | null
  organizacao?: number | string | { id: number | string } | null
  entraOid?: string | null
  entraTid?: string | null
  googleSub?: string | null
  lawflowSub?: string | null
  perfil?: string | null
  sessionVersion?: number | null
}

export interface IdentityStore {
  findOrgByTenant(tid: string): Promise<OrgRecord | null>
  findUserByIdentity(oid: string, tid: string): Promise<UserRecord | null>
  findUserByEmail(email: string): Promise<UserRecord | null>
  linkIdentity(userId: UserRecord['id'], oid: string, tid: string): Promise<UserRecord>
}

export interface GoogleIdentityStore {
  findOrgById(id: OrgRecord['id']): Promise<OrgRecord | null>
  findUserByGoogleSub(sub: string): Promise<UserRecord | null>
  findUserByEmail(email: string): Promise<UserRecord | null>
  linkGoogle(userId: UserRecord['id'], sub: string): Promise<UserRecord>
}

export type LinkDenied =
  | 'tenant_not_allowed'
  | 'domain_not_allowed'
  | 'user_not_registered'
  | 'user_inactive'
  | 'org_mismatch'
  | 'identity_conflict'

export type LinkResult =
  | { ok: true; user: UserRecord; linked: boolean }
  | { ok: false; reason: LinkDenied }

const orgIdOf = (u: UserRecord) =>
  u.organizacao && typeof u.organizacao === 'object' ? u.organizacao.id : u.organizacao

/**
 * O email é aceite se o domínio for da organização ou se o endereço exato
 * constar da lista de convidados (contas externas convidadas no Entra).
 */
export function emailAllowed(email: string, org: OrgRecord): boolean {
  const e = email.trim().toLowerCase()
  const convidados = (org.emailsConvidados ?? []).map((c) => c.email.trim().toLowerCase())
  if (convidados.includes(e)) return true
  const domains = (org.dominiosPermitidos ?? []).map((d) => d.dominio.trim().toLowerCase())
  const domain = e.split('@').pop() ?? ''
  return domains.includes(domain)
}

export async function resolveIdentity(
  store: IdentityStore,
  rawIdentity: EntraIdentity,
): Promise<LinkResult> {
  // Emails comparam-se sempre em minúsculas (o Payload também os guarda assim).
  const identity = { ...rawIdentity, email: rawIdentity.email.trim().toLowerCase() }
  const org = await store.findOrgByTenant(identity.tid)
  if (!org || !org.ativo || !org.permitirLogin) return { ok: false, reason: 'tenant_not_allowed' }
  if (!emailAllowed(identity.email, org)) return { ok: false, reason: 'domain_not_allowed' }

  const check = (user: UserRecord): LinkDenied | null => {
    if (user.ativo === false) return 'user_inactive'
    if (String(orgIdOf(user)) !== String(org.id)) return 'org_mismatch'
    return null
  }

  const known = await store.findUserByIdentity(identity.oid, identity.tid)
  if (known) {
    const denied = check(known)
    return denied ? { ok: false, reason: denied } : { ok: true, user: known, linked: false }
  }

  const byEmail = await store.findUserByEmail(identity.email)
  if (!byEmail) return { ok: false, reason: 'user_not_registered' }
  if (byEmail.entraOid) return { ok: false, reason: 'identity_conflict' }
  const denied = check(byEmail)
  if (denied) return { ok: false, reason: denied }

  const user = await store.linkIdentity(byEmail.id, identity.oid, identity.tid)
  return { ok: true, user, linked: true }
}

/**
 * Login com Google (contas Gmail). Mesmas regras do Microsoft: ninguém é criado
 * automaticamente (só entra quem o sócio registou em Utilizadores, com o mesmo
 * email); a conta fica ligada ao "sub" da Google no primeiro login e, a partir
 * daí, é esse identificador que conta; uma conta já ligada a outra conta Google
 * nunca é religada sozinha; a conta e a organização dela têm de estar ativas.
 */
export async function resolveGoogleIdentity(
  store: GoogleIdentityStore,
  raw: { sub: string; email: string },
): Promise<LinkResult> {
  const email = raw.email.trim().toLowerCase()

  const check = async (user: UserRecord): Promise<LinkDenied | null> => {
    if (user.ativo === false) return 'user_inactive'
    const orgId = orgIdOf(user)
    const org = orgId != null ? await store.findOrgById(orgId) : null
    if (!org || !org.ativo || !org.permitirLogin) return 'tenant_not_allowed'
    return null
  }

  const known = await store.findUserByGoogleSub(raw.sub)
  if (known) {
    const denied = await check(known)
    return denied ? { ok: false, reason: denied } : { ok: true, user: known, linked: false }
  }

  const byEmail = await store.findUserByEmail(email)
  if (!byEmail) return { ok: false, reason: 'user_not_registered' }
  if (byEmail.googleSub) return { ok: false, reason: 'identity_conflict' }
  const denied = await check(byEmail)
  if (denied) return { ok: false, reason: denied }

  const user = await store.linkGoogle(byEmail.id, raw.sub)
  return { ok: true, user, linked: true }
}

/** Entrar com LawFlow (plano CRM/ERP, fase 3). */
export interface LawflowIdentityStore {
  findUserByLawflowSub(sub: string): Promise<UserRecord | null>
  findUserByEmail(email: string): Promise<UserRecord | null>
  findOrgById(id: OrgRecord['id']): Promise<OrgRecord | null>
  /** A organização do próprio escritório (tipo "escritorio"), onde ficam as contas novas. */
  findOfficeOrg(): Promise<OrgRecord | null>
  createLawflowUser(data: { sub: string; email: string; nome: string; perfil: string; organizacao: OrgRecord['id'] }): Promise<UserRecord>
}

export type LawflowLinkResult =
  | { ok: true; user: UserRecord; created: boolean }
  | { ok: false; reason: LinkDenied }

/**
 * Entrar com LawFlow. Diferente do Google e do Microsoft (decidido em 2026-11-13):
 * - a conta liga-se só pelo "sub" do LawFlow; um email igual nunca liga contas
 *   (identity_conflict: o sócio revê o acesso);
 * - no primeiro login a conta é criada, interna, com acesso ao back-office e o perfil
 *   do LexVision; as funcionalidades do site continuam a ser dadas pelo Administrador;
 * - a conta e a organização têm de estar ativas.
 */
export async function resolveLawflowIdentity(
  store: LawflowIdentityStore,
  raw: { sub: string; email: string; name: string; perfil: string },
): Promise<LawflowLinkResult> {
  const email = raw.email.trim().toLowerCase()

  const orgAllowed = (org: OrgRecord | null) => Boolean(org && org.ativo && org.permitirLogin)

  const known = await store.findUserByLawflowSub(raw.sub)
  if (known) {
    if (known.ativo === false) return { ok: false, reason: 'user_inactive' }
    const orgId = orgIdOf(known)
    if (!orgAllowed(orgId != null ? await store.findOrgById(orgId) : null)) return { ok: false, reason: 'tenant_not_allowed' }
    return { ok: true, user: known, created: false }
  }

  if (await store.findUserByEmail(email)) return { ok: false, reason: 'identity_conflict' }

  const org = await store.findOfficeOrg()
  if (!org || !orgAllowed(org)) return { ok: false, reason: 'tenant_not_allowed' }

  const user = await store.createLawflowUser({ sub: raw.sub, email, nome: raw.name || email, perfil: raw.perfil, organizacao: org.id })
  return { ok: true, user, created: true }
}

/** Mensagens mostradas no ecrã de login (PT-PT, sem revelar detalhes internos). */
export const LOGIN_MESSAGES: Record<string, string> = {
  tenant_not_allowed: 'Esta conta não pertence a uma organização autorizada.',
  domain_not_allowed: 'Este email não está autorizado. Se é convidado, peça ao sócio que o acrescente aos convidados.',
  user_not_registered: 'Esta conta ainda não tem acesso. Peça ao sócio que a registe no back-office, com este email.',
  user_inactive: 'Esta conta está desativada. Contacte o sócio.',
  org_mismatch: 'Esta conta não está associada a esta organização.',
  identity_conflict: 'Este email já está associado a outra conta (Google, Microsoft ou LawFlow). Contacte o sócio para rever o acesso.',
  state: 'O pedido de login expirou ou é inválido. Tente novamente.',
  entra_error: 'A Microsoft não concluiu o login. Tente novamente.',
  google_error: 'A Google não concluiu o login. Tente novamente.',
  email_not_verified: 'O email desta conta Google não está verificado. Verifique-o na Google e tente novamente.',
  token: 'Não foi possível validar a resposta do login. Tente novamente.',
  not_configured: 'O login Microsoft ainda não está configurado neste ambiente.',
  google_not_configured: 'O login com Google ainda não está configurado neste ambiente.',
  lawflow_error: 'O LawFlow não concluiu o login. Tente novamente.',
  lawflow_not_configured: 'O login com LawFlow ainda não está configurado neste ambiente.',
  lawflow_sem_acesso: 'Esta conta LawFlow não tem um perfil interno neste escritório. Peça acesso ao sócio no LawFlow.',
  lawflow_indisponivel: 'O LawFlow não respondeu. Tente novamente dentro de instantes.',
  saiu: 'Sessão terminada.',
}
