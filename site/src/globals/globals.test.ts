import type { ArrayField, Field, GroupField, RowField, TabsField, TextField } from 'payload'
import { describe, expect, it } from 'vitest'

import { Inicio } from './Inicio'
import { Tema } from './Tema'


/** Campos fora dos retângulos (grupos sem nome, só visuais: caixa() em fields/common.ts). */
const semCaixas = (fs: Field[]): Field[] =>
  fs.flatMap((f) => (f.type === 'group' && !('name' in f && f.name) ? semCaixas(f.fields) : [f]))

describe('Tema: paleta de cores no back-office', () => {
  it('todos os campos de cor têm o seletor com paleta configurado', () => {
    // Separadores «Cores» e «Fontes». Em «Cores», o primeiro campo é o botão
    // "Repor as cores iniciais"; os outros, os dois modos.
    const [separadores] = semCaixas(Tema.fields) as TabsField[]
    expect(separadores.tabs.map((t) => t.label)).toEqual(['Cores', 'Fontes'])
    const [repor, ...modos] = separadores.tabs[0].fields
    expect(repor.type).toBe('ui')
    expect(modos).toHaveLength(2)
    for (const modoField of modos) {
      expect(modoField.type).toBe('group')
      const group = modoField as GroupField
      for (const row of group.fields) {
        expect(row.type).toBe('row')
        const rowField = row as RowField
        for (const f of rowField.fields) {
          expect(f.type).toBe('text')
          const textField = f as TextField
          expect(textField.admin?.components?.Field).toBe('@/components/admin/CorField#CorField')
        }
      }
    }
  })
})

describe('Inicio: limite de caracteres das notícias', () => {
  // 1.º retângulo: «Visível no site» e o quadro do menu; 2.º retângulo: os separadores.
  const tabs = semCaixas(Inicio.fields).find((f) => f.type === 'tabs')
  if (!tabs || tabs.type !== 'tabs') throw new Error('Esperava-se tabs no Início')
  const barraTab = tabs.tabs.find((t) => t.label === 'Barra de notícias')
  if (!barraTab) throw new Error('Separador Barra de notícias não encontrado')

  const limiteField = barraTab.fields.find(
    (f) => 'name' in f && f.name === 'noticiasLimiteCaracteres',
  ) as TextField | undefined

  const noticiasField = barraTab.fields.find((f) => 'name' in f && f.name === 'noticias') as
    ArrayField | undefined

  it('campo noticiasLimiteCaracteres tem valor por defeito de 1 000', () => {
    expect(limiteField).toBeDefined()
    expect(limiteField?.type).toBe('number')
    expect(limiteField?.defaultValue).toBe(1000)
    expect(limiteField?.label).toBe('Limite das notícias')
  })

  it('validação do texto da notícia respeita o limite por defeito de 1 000 caracteres', async () => {
    const textoField = noticiasField?.fields.find((f) => 'name' in f && f.name === 'texto') as
      TextField | undefined
    expect(textoField).toBeDefined()
    expect(textoField?.type).toBe('textarea')

    const validate = textoField?.validate
    expect(typeof validate).toBe('function')
    if (typeof validate !== 'function') return

    // 1000 caracteres deve passar
    const text1000 = 'A'.repeat(1000)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const res1000 = await (validate as any)(text1000, { data: {} })
    expect(res1000).toBe(true)

    // 1001 caracteres deve falhar
    const text1001 = 'A'.repeat(1001)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const res1001 = await (validate as any)(text1001, { data: {} })
    expect(res1001).toMatch(/ultrapassa o limite de 1000 caracteres/)
  })

  it('validação do texto da notícia respeita limite customizado', async () => {
    const textoField = noticiasField?.fields.find((f) => 'name' in f && f.name === 'texto') as
      TextField | undefined
    const validate = textoField?.validate
    if (typeof validate !== 'function') return

    // Com limite customizado de 300
    const text350 = 'B'.repeat(350)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const res350 = await (validate as any)(text350, { data: { noticiasLimiteCaracteres: 300 } })
    expect(res350).toMatch(/ultrapassa o limite de 300 caracteres/)

    const text300 = 'B'.repeat(300)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const res300 = await (validate as any)(text300, { data: { noticiasLimiteCaracteres: 300 } })
    expect(res300).toBe(true)
  })
})

describe('Idiomas: inclusão do Espanhol (ES)', () => {
  it('inclui o campo de Espanhol no global Idiomas', async () => {
    const { Idiomas } = await import('./Idiomas')
    const campoEs = semCaixas(Idiomas.fields).find((f) => 'name' in f && f.name === 'es')
    expect(campoEs).toBeDefined()
    expect(campoEs && 'label' in campoEs && campoEs.label).toBe('Espanhol (ES)')
  })
})

describe('Paginas: bloco de texto configurável', () => {
  it('o bloco de texto tem opções de fonte, tamanho, alinhamento e cor com paleta', async () => {
    const { Paginas } = await import('@/collections/Paginas')
    const blocosField = semCaixas(Paginas.fields).find((f) => 'name' in f && f.name === 'blocos')
    expect(blocosField).toBeDefined()
    if (!blocosField || blocosField.type !== 'blocks') throw new Error('Esperava-se campo blocks')

    const blocoTexto = blocosField.blocks.find((b) => b.slug === 'texto')
    expect(blocoTexto).toBeDefined()
    if (!blocoTexto) throw new Error('Bloco texto não encontrado')

    const campos = blocoTexto.fields.flatMap((f) =>
      f.type === 'row' ? (f as RowField).fields : [f],
    )
    const nomes = campos.map((f) => ('name' in f ? f.name : ''))
    expect(nomes).toEqual(
      expect.arrayContaining(['fonte', 'tamanho', 'alinhamento', 'cor', 'corEscuro']),
    )

    for (const nome of ['cor', 'corEscuro']) {
      const campoCor = campos.find((f) => 'name' in f && f.name === nome) as TextField | undefined
      expect(campoCor?.admin?.components?.Field).toBe('@/components/admin/CorField#CorField')
    }

    const campoAlinhamento = campos.find((f) => 'name' in f && f.name === 'alinhamento') as
      { defaultValue?: unknown } | undefined
    expect(campoAlinhamento?.defaultValue).toBe('justificado')
  })

  it('cada cor do bloco de texto exige contraste AA com o fundo do seu modo', async () => {
    const { Paginas } = await import('@/collections/Paginas')
    const blocos = semCaixas(Paginas.fields).find((f) => 'name' in f && f.name === 'blocos')
    if (!blocos || blocos.type !== 'blocks') throw new Error('Esperava-se campo blocks')
    const campos = blocos.blocks
      .find((b) => b.slug === 'texto')!
      .fields.flatMap((f) => (f.type === 'row' ? (f as RowField).fields : [f]))
    const validar = (nome: string) =>
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (campos.find((f) => 'name' in f && f.name === nome) as any).validate as (
        v: unknown,
        o: unknown,
      ) => Promise<true | string>
    const req = {
      payload: {
        findGlobal: async () => ({ claro: { fundo: '#f8f9fa' }, escuro: { fundo: '#0d1624' } }),
      },
    }

    expect(await validar('cor')('', { req })).toBe(true)
    expect(await validar('cor')('#202d4b', { req })).toBe(true)
    expect(await validar('cor')('#d1d5db', { req })).toMatch(/modo claro/)
    expect(await validar('corEscuro')('#d1d5db', { req })).toBe(true)
    expect(await validar('corEscuro')('#202d4b', { req })).toMatch(/modo escuro/)
    expect(await validar('cor')('azul', { req })).toMatch(/#rrggbb/)
  })
})

describe('Paleta de cores em todos os campos de cor', () => {
  it('as cores da barra de notícias usam o seletor com paleta', () => {
    const tabs = semCaixas(Inicio.fields).find((f) => f.type === 'tabs')
    if (!tabs || tabs.type !== 'tabs') throw new Error('Esperava-se tabs no Início')
    const barra = tabs.tabs.find((t) => t.label === 'Barra de notícias')!
    const campos = barra.fields.flatMap((f) => (f.type === 'row' ? (f as RowField).fields : [f]))
    for (const nome of ['noticiasCorFundo', 'noticiasCorTexto']) {
      const f = campos.find((c) => 'name' in c && c.name === nome) as TextField | undefined
      expect(f?.admin?.components?.Field).toBe('@/components/admin/CorField#CorField')
    }
  })
})
