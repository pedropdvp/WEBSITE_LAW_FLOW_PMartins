import type { Access, PayloadRequest } from 'payload'
import { describe, expect, it } from 'vitest'

import { comModulo } from './modulos'
import { publishedOrStaff } from './roles'

const u = (perfil: string, extra: Record<string, unknown> = {}) => ({ id: 1, collection: 'users', perfil, tipo: 'interno', ativo: true, ...extra })

/** Pedido falso: o painel Plano e funcionalidades vem de findGlobal. */
function pedido(user: unknown, modulos: Record<string, boolean>) {
  const req = { user, context: {}, payload: { findGlobal: async () => ({ modulos }) } }
  return { req: req as unknown as PayloadRequest }
}

const tudo: Access = () => true

describe('regras de acesso por funcionalidade', () => {
  it('sem a funcionalidade atribuída: lê só o que o público lê, não altera nada', async () => {
    const socio = u('socio', { acessoBackoffice: true, modulos: [] })
    expect(await comModulo(publishedOrStaff, 'read', 'equipa')(pedido(socio, { equipa: true }))).toEqual({
      and: [{ _status: { equals: 'published' } }, { visivel: { not_equals: false } }],
    })
    expect(await comModulo(tudo, 'update', 'equipa')(pedido(socio, { equipa: true }))).toBe(false)
    expect(await comModulo(tudo, 'create', 'equipa')(pedido(socio, { equipa: true }))).toBe(false)
  })
  it('com a funcionalidade ligada e atribuída: segue a regra original', async () => {
    const socio = u('socio', { acessoBackoffice: true, modulos: ['equipa'] })
    expect(await comModulo(publishedOrStaff, 'read', 'equipa')(pedido(socio, { equipa: true }))).toBe(true)
    expect(await comModulo(tudo, 'update', 'equipa')(pedido(socio, { equipa: true }))).toBe(true)
  })
  it('atribuída mas desligada no plano do cliente: bloqueada', async () => {
    const socio = u('socio', { acessoBackoffice: true, modulos: ['equipa'] })
    expect(await comModulo(tudo, 'update', 'equipa')(pedido(socio, { equipa: false }))).toBe(false)
  })
  it('o Administrador e os visitantes seguem a regra original', async () => {
    expect(await comModulo(tudo, 'delete', 'faturacao')(pedido(u('admin'), {}))).toBe(true)
    expect(await comModulo(publishedOrStaff, 'read', 'equipa')(pedido(null, {}))).toEqual({
      and: [{ _status: { equals: 'published' } }, { visivel: { not_equals: false } }],
    })
  })
})
