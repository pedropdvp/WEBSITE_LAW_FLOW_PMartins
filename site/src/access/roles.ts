/**
 * Permissões por perfil, aplicadas no servidor pelo Payload em cada operação
 * (API REST, Local API e painel). Esconder botões no painel não chega;
 * estas funções são a fonte de verdade.
 *
 * Matriz: secção "Área reservada dos advogados" do plano.
 */
import type { Access, FieldAccess, PayloadRequest, Where } from 'payload'

export const PERFIS = ['admin', 'socio', 'advogado', 'assistente'] as const
export type Perfil = (typeof PERFIS)[number]

type AppUser = {
  id: number | string
  perfil?: Perfil | null
  tipo?: 'interno' | 'externo' | null
  ativo?: boolean | null
  advogado?: number | string | { id: number | string } | null
  collection?: string
}

export function asUser(user: unknown): AppUser | null {
  const u = user as AppUser | null | undefined
  if (!u || u.collection !== 'users' || u.ativo === false) return null
  return u
}

export const isStaff = (user: unknown): boolean => asUser(user)?.tipo === 'interno'
/** Administrador da plataforma (Pharus): acima do Sócio, com todas as permissões. */
export const isAdmin = (user: unknown): boolean => isStaff(user) && asUser(user)?.perfil === 'admin'
/** Sócio, ou o Administrador, que pode tudo o que o Sócio pode. */
export const isSocio = (user: unknown): boolean => isStaff(user) && (asUser(user)?.perfil === 'socio' || isAdmin(user))
/** O Administrador passa em todas as verificações de perfil. */
export const hasPerfil = (user: unknown, ...perfis: Perfil[]): boolean =>
  isStaff(user) && (isAdmin(user) || perfis.includes(asUser(user)?.perfil as Perfil))

export function advogadoIdOf(user: unknown): number | string | null {
  const a = asUser(user)?.advogado
  if (a == null) return null
  return typeof a === 'object' ? a.id : a
}

/* ---------- Funções de acesso reutilizáveis ---------- */

export const anyone: Access = () => true
export const nobody: Access = () => false
export const staffOnly: Access = ({ req }) => isStaff(req.user)
export const socioOnly: Access = ({ req }) => isSocio(req.user)
export const adminOnly: Access = ({ req }) => isAdmin(req.user)

/** "Visível" desligado no back-office: fora do site e também da API pública. */
const soVisivel: Where = { visivel: { not_equals: false } }

/** Conteúdo com rascunhos: o público só lê o que está publicado e visível. */
export const publishedOrStaff: Access = ({ req }) => {
  if (isStaff(req.user)) return true
  return { and: [{ _status: { equals: 'published' } }, soVisivel] } satisfies Where
}

/** Conteúdo sem rascunhos (links, escritórios, redes sociais): o público só lê o que está visível. */
export const visibleOrStaff: Access = ({ req }) => (isStaff(req.user) ? true : soVisivel)

export const socioField: FieldAccess = ({ req }) => isSocio(req.user)
export const staffField: FieldAccess = ({ req }) => isStaff(req.user)
export const adminField: FieldAccess = ({ req }) => isAdmin(req.user)

export function userFrom(req: PayloadRequest): AppUser | null {
  return asUser(req.user)
}
