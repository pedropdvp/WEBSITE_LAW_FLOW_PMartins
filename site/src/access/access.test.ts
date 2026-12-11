import type { PayloadRequest } from 'payload'
import { describe, expect, it } from 'vitest'

import { contrastFailures } from '@/globals/Tema'
import { toPortugal } from '@/i18n/pt-PT'
import { contrastRatio } from '@/lib/contrast'

import { hasPerfil, isSocio, isStaff } from './roles'
import { onlySocioPublishes } from './workflow'

const user = (perfil: string, extra: Record<string, unknown> = {}) => ({
  id: 1,
  collection: 'users',
  perfil,
  tipo: 'interno',
  ativo: true,
  ...extra,
})

describe('perfis', () => {
  it('distingue sócio, advogado e assistente', () => {
    expect(isSocio(user('socio'))).toBe(true)
    expect(isSocio(user('advogado'))).toBe(false)
    expect(hasPerfil(user('assistente'), 'socio', 'assistente')).toBe(true)
  })
  it('conta desativada ou externa não é colaborador', () => {
    expect(isStaff(user('socio', { ativo: false }))).toBe(false)
    expect(isStaff(user('socio', { tipo: 'externo' }))).toBe(false)
    expect(isSocio(user('socio', { tipo: 'externo' }))).toBe(false)
  })
})

describe('só o sócio publica', () => {
  const run = (u: unknown, operation: string, args: Record<string, unknown>) =>
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (onlySocioPublishes as any)({ args, operation, req: { user: u } as PayloadRequest })

  it('advogado grava rascunho', () => {
    expect(() => run(user('advogado'), 'update', { draft: true, data: { _status: 'draft' } })).not.toThrow()
  })
  it('advogado não publica', () => {
    expect(() => run(user('advogado'), 'update', { draft: false, data: {} })).toThrow(/Só o sócio/)
  })
  it('advogado não publica com draft=true e _status published (atalho do Payload)', () => {
    expect(() => run(user('advogado'), 'update', { draft: true, data: { _status: 'published' } })).toThrow(/Só o sócio/)
  })
  it('assistente não publica todas as línguas nem repõe versões', () => {
    expect(() => run(user('assistente'), 'update', { draft: true, data: {}, publishAllLocales: true })).toThrow()
    expect(() => run(user('assistente'), 'restoreVersion', {})).toThrow(/repor versões/)
  })
  it('sócio publica', () => {
    expect(() => run(user('socio'), 'update', { draft: false, data: { _status: 'published' } })).not.toThrow()
  })
})

describe('contraste AA', () => {
  it('calcula o rácio WCAG', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 0)
  })
  it('as cores por omissão passam nos dois modos', () => {
    const claro = { fundo: '#f8f9fa', superficie: '#ffffff', texto: '#162238', textoCorpo: '#4a5568', botao: '#202d4b', textoBotao: '#ffffff', kicker: '#5a4316' }
    const escuro = { fundo: '#0d1624', superficie: '#141d32', texto: '#f0f1f2', textoCorpo: '#c5cad6', botao: '#b9c6ec', textoBotao: '#0a1835', kicker: '#c4a66e' }
    expect(contrastFailures({ claro, escuro })).toEqual([])
  })
  it('recusa bronze como texto sobre fundo claro', () => {
    const claro = { fundo: '#f8f9fa', superficie: '#ffffff', texto: '#162238', textoCorpo: '#4a5568', botao: '#202d4b', textoBotao: '#ffffff', kicker: '#9b7e4b' }
    expect(contrastFailures({ claro })).toHaveLength(1)
  })
})

describe('painel em PT-PT', () => {
  it('troca vocabulário do Brasil', () => {
    expect(toPortugal('Salvar rascunho do usuário')).toBe('Guardar rascunho do utilizador')
    expect(toPortugal('Excluir arquivo')).toBe('Eliminar ficheiro')
    expect(toPortugal('Nova senha')).toBe('Nova palavra-passe')
  })
})
