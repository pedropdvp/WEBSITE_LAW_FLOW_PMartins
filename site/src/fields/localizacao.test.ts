import type { Field, TextField, Validate } from 'payload'
import { describe, expect, it } from 'vitest'

import { copiadoDoPT, obrigatoriosSoNoPT, recursoFalsosDoPT, todosCopiadosDoPT } from './localizacao'

const req = (locale: string) => ({ locale, t: (k: string) => k, payload: { config: {} } })
const validar = (f: Field, valor: unknown, locale: string) =>
  ((f as TextField).validate as Validate)(valor, { req: req(locale) } as never)

describe('Campos traduzíveis obrigatórios: só em português', () => {
  const [titulo] = obrigatoriosSoNoPT([{ name: 'titulo', type: 'text', required: true, localized: true }])

  it('continuam required (tipos e asterisco) mas sem NOT NULL na base de dados (admin.condition)', () => {
    expect((titulo as TextField).required).toBe(true)
    expect(typeof (titulo as TextField).admin?.condition).toBe('function')
  })

  it('continuam obrigatórios em PT', () => {
    expect(validar(titulo, '', 'pt')).toBe('validation:required')
    expect(validar(titulo, 'Sobre nós', 'pt')).toBe(true)
  })

  it('podem ficar vazios nas outras línguas (o site mostra o PT)', () => {
    for (const l of ['en', 'fr', 'es']) expect(validar(titulo, '', l)).toBe(true)
  })

  it('mantêm a validação própria do campo', () => {
    const [url] = obrigatoriosSoNoPT([
      { name: 'url', type: 'text', required: true, localized: true, validate: (v: unknown) => (v === 'mau' ? 'Endereço inválido' : true) },
    ])
    expect(validar(url, 'mau', 'en')).toBe('Endereço inválido')
    expect(validar(url, '', 'en')).toBe(true)
    expect(validar(url, '', 'pt')).toBe('validation:required')
  })

  it('validação própria que exige valor (ex.: capa do vídeo) só exige em PT', () => {
    const [capa] = obrigatoriosSoNoPT([
      { name: 'capa', type: 'upload', relationTo: 'media', localized: true, validate: (v: unknown) => (v ? true : 'Escolha a capa.') },
    ])
    expect(validar(capa, null, 'pt')).toBe('Escolha a capa.')
    expect(validar(capa, null, 'en')).toBe(true)
    expect(validar(capa, 7, 'fr')).toBe(true)
  })

  it('chegam aos campos dentro de grupos, separadores, listas e blocos', () => {
    const [grupo] = obrigatoriosSoNoPT([
      {
        type: 'tabs',
        tabs: [
          {
            label: 'A',
            fields: [
              { name: 'lista', type: 'array', fields: [{ name: 'texto', type: 'text', required: true, localized: true }] },
              { name: 'blocos', type: 'blocks', blocks: [{ slug: 'b', fields: [{ name: 'x', type: 'text', required: true, localized: true }] }] },
            ],
          },
        ],
      },
    ])
    const tab = (grupo as { tabs: { fields: Field[] }[] }).tabs[0]
    const lista = tab.fields[0] as { fields: TextField[] }
    const blocos = tab.fields[1] as { blocks: { fields: TextField[] }[] }
    expect(lista.fields[0].admin?.condition).toBeTypeOf('function')
    expect(blocos.blocks[0].fields[0].admin?.condition).toBeTypeOf('function')
  })

  it('mantêm uma condição de visibilidade já existente', () => {
    const condicao = () => false
    const [c] = obrigatoriosSoNoPT([{ name: 'x', type: 'text', required: true, localized: true, admin: { condition: condicao } }])
    expect((c as TextField).admin?.condition).toBe(condicao)
  })

  it('não mexem nos campos não traduzíveis', () => {
    const original: Field = { name: 'nif', type: 'text', required: true }
    const [nif] = obrigatoriosSoNoPT([original])
    expect(nif).toEqual(original)
  })
})

describe('Campos por língua com cópia do português', () => {
  it('copiadoDoPT: por língua e marcados para não irem ao tradutor', () => {
    const f = copiadoDoPT({ name: 'cedula', type: 'text', admin: { description: 'x' } }) as TextField
    expect(f.localized).toBe(true)
    expect(f.admin).toEqual({ description: 'x', custom: { copiar: true } })
  })

  it('todosCopiadosDoPT: todos os campos com dados, dentro de linhas e caixas; os já por língua e os ui ficam', () => {
    const [caixa] = todosCopiadosDoPT([
      {
        type: 'group',
        fields: [
          { name: 'visivel', type: 'checkbox' },
          { type: 'row', fields: [{ name: 'veu', type: 'number' }] },
          { name: 'fotografia', type: 'upload', relationTo: 'media', localized: true },
          { name: 'aviso', type: 'ui', admin: { components: { Field: 'x' } } },
        ],
      },
    ]) as unknown as [{ fields: [Field & { localized?: boolean; admin?: unknown }, { fields: [Field & { localized?: boolean }] }, Field & { admin?: unknown }, Field & { localized?: boolean }] }]
    expect(caixa.fields[0].localized).toBe(true)
    expect(caixa.fields[1].fields[0].localized).toBe(true)
    expect(caixa.fields[2].admin).toBeUndefined()
    expect(caixa.fields[3].localized).toBeUndefined()
  })

  it('recursoFalsosDoPT: «Visível» desligado e 0 em PT valem nas línguas sem valor próprio', async () => {
    const campos = todosCopiadosDoPT([
      { name: 'visivel', type: 'checkbox', defaultValue: true },
      { name: 'veu', type: 'number', defaultValue: 40 },
      { name: 'todoOSite', type: 'checkbox' },
    ])
    const todos = { visivel: { pt: false }, veu: { pt: 0, en: 60 }, todoOSite: { pt: true, en: false } }
    const hook = recursoFalsosDoPT('fundo', campos)
    const correr = (locale: string, fallbackLocale: unknown, doc: Record<string, unknown>) =>
      hook({ doc, req: { locale, fallbackLocale, payload: { findGlobal: async () => todos } } } as never)
    expect(await correr('en', 'pt', { visivel: true, veu: 60, todoOSite: false })).toEqual({ visivel: false, veu: 60, todoOSite: false })
    // Sem recurso ao PT (ex.: o back-office a ler só a língua), fica como está.
    expect(await correr('en', false, { visivel: true })).toEqual({ visivel: true })
    expect(await correr('pt', 'pt', { visivel: false })).toEqual({ visivel: false })
  })
})

describe('copiadoDoPT: valor por omissão só em português', () => {
  it('em PT, o valor por omissão; nas outras línguas, vazio (segue o PT)', () => {
    const f = copiadoDoPT({ name: 'tipo', type: 'select', defaultValue: 'opiniao', options: ['opiniao', 'alerta'] }) as unknown as { defaultValue: (a: { locale?: string }) => unknown }
    expect(f.defaultValue({ locale: 'pt' })).toBe('opiniao')
    expect(f.defaultValue({})).toBe('opiniao')
    expect(f.defaultValue({ locale: 'fr' })).toBeUndefined()
  })
})
