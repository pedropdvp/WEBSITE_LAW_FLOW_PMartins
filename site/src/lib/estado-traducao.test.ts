import { describe, expect, it } from 'vitest'

import { type CampoInfo, estadoTraducao, temConteudo } from './estado-traducao'

const lexical = (texto: string) => ({ root: { children: [{ type: 'paragraph', children: texto ? [{ type: 'text', text: texto }] : [] }] } })

const campos: CampoInfo[] = [
  { name: 'titulo', label: 'Título', type: 'text', localized: true },
  { name: 'slug', type: 'text', localized: true },
  { name: 'imagem', type: 'upload', localized: true },
  { name: 'corpo', label: 'Texto', type: 'richText', localized: true },
  { name: 'nif', type: 'text' },
  { name: 'seo', type: 'group', fields: [{ name: 'descricao', label: 'Meta descrição', type: 'textarea', localized: true }] },
  { name: 'perguntas', label: 'Perguntas', type: 'array', fields: [{ name: 'pergunta', label: 'Pergunta', type: 'text', localized: true }] },
  { name: 'blocos', label: 'Blocos', type: 'blocks', blocks: [{ slug: 'texto', fields: [{ name: 'texto', label: 'Bloco', type: 'textarea', localized: true }] }] },
  { type: 'tabs', tabs: [{ fields: [{ name: 'kicker', label: 'Etiqueta', type: 'text', localized: true }] }] },
]

const dados = {
  titulo: { pt: 'Sobre nós', en: 'About us' },
  slug: { pt: 'sobre-nos' },
  imagem: { pt: 3 },
  corpo: { pt: lexical('Texto'), en: lexical('') },
  nif: '123',
  seo: { descricao: { pt: 'Resumo', fr: 'Résumé' } },
  perguntas: [{ id: 'a', pergunta: { pt: 'Quanto custa?', en: 'How much?' } }, { id: 'b', pergunta: { pt: '' } }],
  blocos: [{ blockType: 'texto', texto: { pt: 'Olá' } }],
  kicker: { pt: 'Escritório' },
}

describe('Estado da tradução de uma ficha', () => {
  it('conta só os textos com conteúdo em PT; imagens, slugs e campos não traduzíveis ficam de fora', () => {
    const en = estadoTraducao(campos, dados, 'en')
    expect(en.total).toBe(6)
    expect(en.traduzidos).toBe(2)
    expect(en.emFalta).toEqual(['Texto', 'Meta descrição', 'Blocos 1 › Bloco', 'Etiqueta'])
  })

  it('texto igual ao português (copiado e ainda não traduzido) conta como por traduzir', () => {
    const e = estadoTraducao([{ name: 'titulo', label: 'Título', type: 'text', localized: true }], { titulo: { pt: 'Contactos', es: 'Contactos', en: 'Contact' } }, 'es')
    expect(e).toMatchObject({ total: 1, traduzidos: 0, emFalta: ['Título'], iguais: ['Título'], vazios: [] })
  })

  it('depois de traduzida, um texto igual ao português (nome próprio, a mesma palavra) conta como traduzido', () => {
    const e = estadoTraducao([{ name: 'titulo', label: 'Título', type: 'text', localized: true }], { titulo: { pt: 'Contactos', es: 'Contactos' } }, 'es', 'pt', { iguaisContam: true })
    expect(e).toMatchObject({ total: 1, traduzidos: 1, emFalta: [], iguais: ['Título'] })
  })

  it('o identificador de cada linha não conta como texto', () => {
    const lista: CampoInfo[] = [{ name: 'itens', label: 'Itens', type: 'array', localized: true, fields: [{ name: 'texto', type: 'text' }, { name: 'id', type: 'text' }] }]
    const e = estadoTraducao(lista, { itens: { pt: [{ id: 'a', texto: 'Um' }] } }, 'en')
    expect(e.total).toBe(1)
  })

  it('separa o que está vazio na língua do que está vazio em português (nada a traduzir)',() => {
    const cs: CampoInfo[] = [
      { name: 'titulo', label: 'Título', type: 'text', localized: true },
      { name: 'resumo', label: 'Resumo', type: 'textarea', localized: true },
    ]
    const e = estadoTraducao(cs, { titulo: { pt: 'Direito Civil', en: null }, resumo: { pt: '', en: '' } }, 'en')
    expect(e).toMatchObject({ total: 1, traduzidos: 0, vazios: ['Título'], emFalta: ['Título'], vaziosPT: ['Resumo'] })
  })

  it('cada língua tem o seu estado', () => {
    expect(estadoTraducao(campos, dados, 'fr').traduzidos).toBe(1)
  })

  it('em PT não há nada a traduzir', () => {
    expect(estadoTraducao(campos, dados, 'pt')).toEqual({ total: 0, traduzidos: 0, emFalta: [], vazios: [], iguais: [], vaziosPT: [] })
  })

  it('texto formatado só com parágrafos vazios conta como vazio', () => {
    expect(temConteudo(lexical(''))).toBe(false)
    expect(temConteudo(lexical('  '))).toBe(false)
    expect(temConteudo(lexical('Olá'))).toBe(true)
  })
})

describe('Campos com cópia do português (contactos, nomes, ligações)', () => {
  const cp = (c: CampoInfo): CampoInfo => ({ ...c, admin: { custom: { copiar: true } } })
  const contactos: CampoInfo[] = [
    { name: 'nome', label: 'Nome', type: 'text', localized: true },
    cp({ name: 'morada', type: 'text', localized: true }),
    cp({ name: 'cidade', type: 'text', localized: true }),
    cp({ name: 'codigoPostal', type: 'text', localized: true }),
    { type: 'row', fields: [cp({ name: 'telefone', type: 'text', localized: true }), cp({ name: 'email', type: 'email', localized: true })] },
    cp({ name: 'telefoneGeral', type: 'text', localized: true }),
    cp({ name: 'whatsapp', type: 'text', localized: true }),
  ]
  it('não contam como por traduzir: vazios, o site usa os do português', () => {
    const e = estadoTraducao(
      contactos,
      { nome: { pt: 'Lisboa', en: 'Lisbon' }, morada: { pt: 'Rua X, 1' }, cidade: { pt: 'Lisboa' }, codigoPostal: { pt: '1000-001' }, telefone: { pt: '+351 210 000 000' }, email: { pt: 'a@b.pt' }, telefoneGeral: { pt: '+351' }, whatsapp: { pt: '+351' } },
      'en',
    )
    expect(e).toMatchObject({ total: 1, traduzidos: 1, emFalta: [] })
  })
})

describe('Listas e blocos inteiros por língua', () => {
  const blocos: CampoInfo = {
    name: 'blocos',
    label: 'Blocos',
    type: 'blocks',
    localized: true,
    blocks: [
      { slug: 'texto', fields: [{ name: 'titulo', label: 'Título', type: 'text' }, { name: 'cor', type: 'text', admin: { custom: { copiar: true } } }, { name: 'blockName', type: 'text' }] },
      { slug: 'faq', fields: [{ name: 'itens', label: 'Itens', type: 'array', fields: [{ name: 'pergunta', label: 'Pergunta', type: 'text' }] }] },
    ],
  }
  const pt = [
    { blockType: 'texto', titulo: 'Quem somos', cor: '#000000', blockName: 'Topo' },
    { blockType: 'faq', itens: [{ pergunta: 'Quanto custa?' }, { pergunta: 'Onde?' }] },
  ]

  it('vazia na língua: o site mostra a do PT e todos os textos dela estão por traduzir', () => {
    const e = estadoTraducao([blocos], { blocos: { pt } }, 'en')
    expect(e).toMatchObject({ total: 3, traduzidos: 0 })
    expect(e.vazios).toEqual(['Blocos 1 › Título', 'Blocos 2 › Itens 1 › Pergunta', 'Blocos 2 › Itens 2 › Pergunta'])
  })

  it('com linhas na língua: compara com o PT na mesma posição (cores e nomes internos não contam)', () => {
    const en = [
      { blockType: 'texto', titulo: 'About us', cor: '#000000', blockName: 'Topo' },
      { blockType: 'faq', itens: [{ pergunta: 'Quanto custa?' }, { pergunta: '' }, { pergunta: 'Only in English' }] },
    ]
    const e = estadoTraducao([blocos], { blocos: { pt, en } }, 'en')
    expect(e).toMatchObject({ total: 4, traduzidos: 2 })
    expect(e.iguais).toEqual(['Blocos 2 › Itens 1 › Pergunta'])
    expect(e.vazios).toEqual(['Blocos 2 › Itens 2 › Pergunta'])
  })
})
