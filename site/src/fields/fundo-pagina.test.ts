import { describe, expect, it } from 'vitest'
import type { Field } from 'payload'

import { fundoDaPagina } from './common'

type Validar = (v: unknown) => true | string
const campo = (nome: string): { validate: Validar } => {
  const grupo = fundoDaPagina() as unknown as { fields: Field[] }
  const linha = grupo.fields.find((f) => f.type === 'row') as unknown as { fields: { name: string; validate: Validar }[] }
  return linha.fields.find((f) => f.name === nome)!
}

describe('Fundo da página: cores com contraste', () => {
  it('modo claro: aceita cores claras, recusa escuras, vazio ou formato errado', () => {
    const { validate } = campo('corClaro')
    expect(validate('#fdf6e3')).toBe(true)
    expect(validate('#10243a')).toMatch(/contraste/)
    expect(validate('')).toBe(true)
    expect(validate('azul')).toBe('Use o formato #rrggbb.')
  })
  it('modo escuro: aceita cores escuras, recusa claras', () => {
    const { validate } = campo('corEscuro')
    expect(validate('#10243a')).toBe(true)
    expect(validate('#e8e8e8')).toMatch(/contraste/)
  })
  it('o grupo guarda-se em `fundo`', () => {
    expect((fundoDaPagina() as unknown as { name: string }).name).toBe('fundo')
  })
})
