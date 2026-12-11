import { describe, expect, it } from 'vitest'

import { criarRascunho, lerRascunho, VALIDADE_RASCUNHO_MS } from './rascunho-agendamento'

const base = {
  respostas: { assunto: '3', quem: 'particular', onde: 'lisboa' },
  advogado: '1',
  periodo: 'manha',
  campos: { nome: ' Ana Teste ', email: 'ana@exemplo.pt', telefone: '+351 912 345 678' },
}

describe('rascunho do pré-agendamento', () => {
  it('guarda e repõe as respostas e os dados de contacto', () => {
    const r = lerRascunho(criarRascunho(base, 1000), 2000)
    expect(r?.respostas).toEqual(base.respostas)
    expect(r?.campos).toEqual({ nome: 'Ana Teste', email: 'ana@exemplo.pt', telefone: '+351 912 345 678' })
    expect(r?.advogado).toBe('1')
    expect(r?.periodo).toBe('manha')
  })

  it('nunca guarda a descrição, a outra parte nem o consentimento', () => {
    const comSensiveis = { ...base, campos: { ...base.campos, assunto: 'segredo', contraparte: 'Fulano', consentimento: 'sim' } }
    const guardado = criarRascunho(comSensiveis as typeof base) ?? ''
    expect(guardado).not.toMatch(/segredo|Fulano|consentimento/)
  })

  it('expira ao fim de 7 dias', () => {
    const g = criarRascunho(base, 0)
    expect(lerRascunho(g, VALIDADE_RASCUNHO_MS - 1)).not.toBeNull()
    expect(lerRascunho(g, VALIDADE_RASCUNHO_MS + 1)).toBeNull()
  })

  it('ignora rascunhos vazios, estragados ou do futuro', () => {
    expect(criarRascunho({ respostas: { assunto: null, quem: null, onde: null }, advogado: '', periodo: 'indiferente', campos: {} })).toBeNull()
    expect(lerRascunho('não é json')).toBeNull()
    expect(lerRascunho(JSON.stringify({ v: 2, guardadoEm: 0 }), 1)).toBeNull()
    expect(lerRascunho(criarRascunho(base, 5000), 1000)).toBeNull()
  })

  it('corta textos longos', () => {
    const r = lerRascunho(criarRascunho({ ...base, campos: { nome: 'x'.repeat(5000) } }, 0), 0)
    expect(r?.campos.nome?.length).toBe(200)
  })
})
