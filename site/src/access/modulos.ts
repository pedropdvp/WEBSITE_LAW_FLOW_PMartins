/**
 * Funcionalidades (lib/modulos.ts) aplicadas no servidor: cada coleção e
 * global de uma funcionalidade só fica disponível a quem o Administrador a
 * atribuiu, e só quando está ligada em Plataforma > Plano e funcionalidades.
 * Vale para o painel e para a API, não só para o menu lateral.
 */
import type { Access, CollectionConfig, GlobalConfig, Payload, PayloadRequest } from 'payload'

import { type ChaveModulo, moduloDe, type Plataforma, podeUsar, type UtilizadorAcesso } from '@/lib/modulos'

import { isAdmin, isStaff } from './roles'

export const PLATAFORMA_SLUG = 'plataforma'

/** O painel Plano e funcionalidades, lido uma vez por pedido. */
export function lerPlataforma(payload: Payload): Promise<Plataforma> {
  return payload
    .findGlobal({ slug: PLATAFORMA_SLUG, depth: 0, overrideAccess: true })
    .then((p) => p as Plataforma)
    .catch(() => ({}))
}

export function plataformaDe(req: PayloadRequest): Promise<Plataforma> {
  const ctx = req.context as { wsbPlataforma?: Promise<Plataforma> }
  ctx.wsbPlataforma ??= lerPlataforma(req.payload)
  return ctx.wsbPlataforma
}

export const utilizadorDe = (user: unknown) => user as UtilizadorAcesso | null

export async function podeUsarModulo(req: PayloadRequest, chave: ChaveModulo): Promise<boolean> {
  if (isAdmin(req.user)) return true
  return podeUsar(utilizadorDe(req.user), await plataformaDe(req), chave)
}

/** Para os endpoints próprios das coleções: resposta 403 quando a funcionalidade não está atribuída. */
export async function semModulo(req: PayloadRequest, chave: ChaveModulo): Promise<Response | null> {
  if (await podeUsarModulo(req, chave)) return null
  return Response.json({ mensagem: 'Não tem acesso a esta funcionalidade. Peça-o ao Administrador da plataforma.' }, { status: 403 })
}

/** O mesmo pedido, como se viesse de um visitante sem sessão (o que o público pode ler). */
function comoVisitante(req: PayloadRequest): PayloadRequest {
  return new Proxy(req, {
    get(alvo, prop) {
      if (prop === 'user') return null
      const v = Reflect.get(alvo, prop, alvo)
      return typeof v === 'function' ? v.bind(alvo) : v
    },
  })
}

type Op = 'create' | 'read' | 'update' | 'delete' | 'readVersions' | 'unlock'

/**
 * Envolve a regra de acesso original. Visitantes, utilizadores externos e o
 * Administrador seguem a regra original. Um colaborador sem a funcionalidade
 * só lê o que o público lê (o site em pré-visualização continua a funcionar)
 * e não cria, altera nem apaga nada.
 */
export function comModulo(original: Access | undefined, op: Op, chave: ChaveModulo): Access {
  const base: Access = original ?? (({ req }) => Boolean(req.user))
  return async (args) => {
    const { req } = args
    if (!req.user || !isStaff(req.user) || isAdmin(req.user)) return base(args)
    if (await podeUsarModulo(req, chave)) return base(args)
    return op === 'read' ? base({ ...args, req: comoVisitante(req) }) : false
  }
}

const OPS_COLECAO: Op[] = ['create', 'read', 'update', 'delete', 'readVersions', 'unlock']
const OPS_GLOBAL: Op[] = ['read', 'update', 'readVersions']

/** Utilizadores tem regras próprias (cada pessoa lê e altera a sua conta): Users.ts. */
const COM_REGRAS_PROPRIAS = new Set(['users'])

/** Página do back-office aberta pelo endereço por quem não tem a funcionalidade: volta ao Painel (GuardaModulo.tsx). */
const guarda = (chave: ChaveModulo) => ({ path: '@/components/admin/GuardaModulo#GuardaModulo', clientProps: { modulo: chave } })

export function withModulo(c: CollectionConfig): CollectionConfig {
  const chave = moduloDe('colecao', c.slug)
  if (!chave) return c
  const components = c.admin?.components
  const admin = {
    ...c.admin,
    components: {
      ...components,
      beforeList: [...(components?.beforeList ?? []), guarda(chave)],
      // A própria conta (Utilizadores) abre sempre; as outras edições pedem a funcionalidade.
      ...(COM_REGRAS_PROPRIAS.has(c.slug)
        ? {}
        : { edit: { ...components?.edit, beforeDocumentControls: [...(components?.edit?.beforeDocumentControls ?? []), guarda(chave)] } }),
    },
  }
  if (COM_REGRAS_PROPRIAS.has(c.slug)) return { ...c, admin }
  const access: Record<string, unknown> = { ...c.access }
  for (const op of OPS_COLECAO) access[op] = comModulo(c.access?.[op], op, chave)
  return { ...c, admin, access: access as CollectionConfig['access'] }
}

export function withModuloGlobal(g: GlobalConfig): GlobalConfig {
  const chave = moduloDe('global', g.slug)
  if (!chave) return g
  const access: Record<string, unknown> = { ...g.access }
  for (const op of OPS_GLOBAL) access[op] = comModulo(g.access?.[op as 'read'], op, chave)
  const elements = g.admin?.components?.elements
  return {
    ...g,
    access: access as GlobalConfig['access'],
    admin: {
      ...g.admin,
      components: {
        ...g.admin?.components,
        elements: { ...elements, beforeDocumentControls: [...(elements?.beforeDocumentControls ?? []), guarda(chave)] },
      },
    },
  }
}

/** Menu lateral e Painel: só as secções que a pessoa pode usar. */
export function podeVerSeccao(user: unknown, plataforma: Plataforma, tipo: 'colecao' | 'global', slug: string): boolean {
  if (isAdmin(user)) return true
  if (slug === PLATAFORMA_SLUG) return false
  const chave = moduloDe(tipo, slug)
  return chave === null || podeUsar(utilizadorDe(user), plataforma, chave)
}
