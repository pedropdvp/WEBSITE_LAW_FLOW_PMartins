import type { Field, FieldAccess } from 'payload'
import { describe, expect, it } from 'vitest'

import { Paginas } from './Paginas'

const campo = (nome: string) => Paginas.fields.find((f) => 'name' in f && f.name === nome) as Field & { access?: { update?: FieldAccess }; localized?: boolean }
const pode = (perfil: string) =>
  campo('traducoesRevistas').access?.update?.({ req: { user: { collection: 'users', tipo: 'interno', perfil } } } as never) as boolean

describe('Páginas legais: tradução jurídica revista', () => {
  it('tem «Página legal» e «Traduções jurídicas revistas» (EN, FR, ES)', () => {
    expect(campo('paginaJuridica')).toBeDefined()
    const opcoes = (campo('traducoesRevistas') as unknown as { options: { value: string }[] }).options.map((o) => o.value)
    expect(opcoes).toEqual(['en', 'fr', 'es'])
  })

  it('não é traduzível (o recurso ao português não pode dar uma tradução como revista)', () => {
    expect(campo('traducoesRevistas').localized).toBeFalsy()
  })

  it('só um Sócio ou um Advogado (ou o Administrador) confirma a revisão', () => {
    expect(pode('socio')).toBe(true)
    expect(pode('advogado')).toBe(true)
    expect(pode('admin')).toBe(true)
    expect(pode('assistente')).toBe(false)
  })
})
