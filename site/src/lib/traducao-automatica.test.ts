import { describe, expect, it } from 'vitest'

import type { CampoInfo } from './estado-traducao'
import { aplicarTraducoes, copiarDoPortugues, dadosParaGravar, recolherTraducoes } from './traducao-automatica'

/** Tradutor falso: põe «EN:» à frente de cada pedaço de texto e mantém as marcas. */
const falso = (textos: string[]) =>
  textos.map((t) => (t.includes('<x') ? t.replace(/(<x\d+>)([^<]*)/g, (_m, a: string, s: string) => `${a}EN:${s}`) : `EN:${t}`))

function traduzir(campos: CampoInfo[], pt: Record<string, unknown>, destino: Record<string, unknown>) {
  const r = recolherTraducoes(campos, pt, destino)
  aplicarTraducoes(r.pedidos, falso(r.pedidos.map((p) => p.texto)))
  return r
}

const lexical = (...paragrafos: unknown[][]) => ({ root: { type: 'root', children: paragrafos.map((children) => ({ type: 'paragraph', children })) } })

describe('Tradução automática: o que se pede', () => {
  const campos: CampoInfo[] = [
    { name: 'titulo', type: 'text', localized: true },
    { name: 'resumo', type: 'textarea', localized: true },
    { name: 'slug', type: 'text', localized: true },
    { name: 'telefone', type: 'text' },
    { name: 'imagem', type: 'upload', localized: true },
  ]

  it('traduz o que está vazio ou ainda igual ao português; deixa o que já foi traduzido à mão', () => {
    const destino: Record<string, unknown> = { titulo: null, resumo: 'Already translated', slug: null, imagem: null }
    const r = traduzir(campos, { titulo: 'Direito Civil', resumo: 'Contratos', slug: 'direito-civil', telefone: '+351', imagem: 3 }, destino)
    expect(destino.titulo).toBe('EN:Direito Civil')
    expect(destino.resumo).toBe('Already translated')
    expect([...r.tocados]).toEqual(['titulo'])
  })

  it('um texto copiado do português (igual) também se traduz', () => {
    const destino: Record<string, unknown> = { titulo: 'Direito Civil' }
    traduzir(campos, { titulo: 'Direito Civil' }, destino)
    expect(destino.titulo).toBe('EN:Direito Civil')
  })

  it('numa ficha já traduzida, um texto igual ao português (nome próprio) não volta ao tradutor', () => {
    const destino: Record<string, unknown> = { titulo: 'Tavira', resumo: null }
    const r = recolherTraducoes(campos, { titulo: 'Tavira', resumo: 'Escritório no Algarve' }, destino, { iguaisMantidos: true })
    expect(r.pedidos.map((p) => p.texto)).toEqual(['Escritório no Algarve'])
  })

  it('nunca traduz slugs, endereços, imagens nem campos não traduzíveis', () => {
    const destino: Record<string, unknown> = {}
    const r = traduzir(campos, { slug: 'direito-civil', telefone: '+351', imagem: 3 }, destino)
    expect(r.pedidos).toHaveLength(0)
    expect(destino).toEqual({})
  })

  it('escapa e repõe os caracteres especiais (&, <, >)', () => {
    const destino: Record<string, unknown> = {}
    const r = recolherTraducoes(campos, { titulo: 'Fiscal & <IVA>' }, destino)
    expect(r.pedidos[0].texto).toBe('Fiscal &amp; &lt;IVA&gt;')
    aplicarTraducoes(r.pedidos, ['Tax &amp; &lt;VAT&gt;'])
    expect(destino.titulo).toBe('Tax & <VAT>')
  })
})

describe('Tradução automática: texto formatado (Lexical)', () => {
  const campos: CampoInfo[] = [{ name: 'descricao', type: 'richText', localized: true }]

  it('um pedido por parágrafo, com o negrito e as ligações no sítio', () => {
    const pt = {
      descricao: lexical(
        [{ type: 'text', text: 'O ' }, { type: 'text', text: 'contrato', format: 1 }, { type: 'link', children: [{ type: 'text', text: 'aqui' }] }],
        [{ type: 'text', text: 'Segundo parágrafo' }],
      ),
    }
    const destino: Record<string, unknown> = {}
    const r = traduzir(campos, pt, destino)
    expect(r.pedidos.map((p) => p.texto)).toEqual(['<x0>O </x0><x1>contrato</x1><x2>aqui</x2>', '<x0>Segundo parágrafo</x0>'])
    const p1 = (destino.descricao as { root: { children: { children: { text?: string; format?: number; children?: { text: string }[] }[] }[] } }).root.children[0]
    expect(p1.children[0].text).toBe('EN:O ')
    expect(p1.children[1]).toMatchObject({ text: 'EN:contrato', format: 1 })
    expect(p1.children[2].children?.[0].text).toBe('EN:aqui')
    // O português não muda.
    expect((pt.descricao.root.children[0].children[1] as { text: string }).text).toBe('contrato')
  })

  it('se o tradutor perder as marcas, o parágrafo fica todo no primeiro pedaço', () => {
    const destino: Record<string, unknown> = {}
    const r = recolherTraducoes(campos, { descricao: lexical([{ type: 'text', text: 'A ' }, { type: 'text', text: 'b' }]) }, destino)
    aplicarTraducoes(r.pedidos, ['The b'])
    const filhos = (destino.descricao as { root: { children: { children: { text: string }[] }[] } }).root.children[0].children
    expect(filhos.map((f) => f.text)).toEqual(['The b', ''])
  })

  it('texto formatado vazio (parágrafos sem texto) não se pede', () => {
    const r = recolherTraducoes(campos, { descricao: lexical([{ type: 'text', text: '  ' }]) }, {})
    expect(r.pedidos).toHaveLength(0)
  })
})

describe('Tradução automática: listas, separadores e textos do site', () => {
  it('listas: traduz os textos de cada linha, a linha certa pelo id', () => {
    const campos: CampoInfo[] = [
      { name: 'faq', type: 'array', fields: [{ name: 'pergunta', type: 'text', localized: true }, { name: 'visivel', type: 'checkbox' }] },
    ]
    const pt = { faq: [{ id: 'b', pergunta: 'Segunda?' }, { id: 'a', pergunta: 'Primeira?' }] }
    const destino: Record<string, unknown> = { faq: [{ id: 'a', pergunta: null, visivel: true }, { id: 'b', pergunta: 'Second?', visivel: false }] }
    const r = traduzir(campos, pt, destino)
    expect(destino.faq).toEqual([{ id: 'a', pergunta: 'EN:Primeira?', visivel: true }, { id: 'b', pergunta: 'Second?', visivel: false }])
    // A lista inteira vai na gravação, com os ids e os outros campos.
    expect(dadosParaGravar(destino, r.tocados)).toEqual({ faq: destino.faq })
  })

  it('separadores com nome e linhas sem nome', () => {
    const campos: CampoInfo[] = [
      {
        type: 'tabs',
        tabs: [
          { name: 'seo', fields: [{ name: 'titulo', type: 'text', localized: true }] },
          { fields: [{ type: 'row', fields: [{ name: 'kicker', type: 'text', localized: true }] }] },
        ],
      },
    ]
    const destino: Record<string, unknown> = {}
    const r = traduzir(campos, { seo: { titulo: 'Título SEO' }, kicker: 'Escritório' }, destino)
    expect(destino).toEqual({ seo: { titulo: 'EN:Título SEO' }, kicker: 'EN:Escritório' })
    expect([...r.tocados].sort()).toEqual(['kicker', 'seo'])
  })

  it('blocos: o bloco certo pelo tipo', () => {
    const campos: CampoInfo[] = [
      { name: 'blocos', type: 'blocks', blocks: [{ slug: 'texto', fields: [{ name: 'corpo', type: 'textarea', localized: true }] }] },
    ]
    const destino: Record<string, unknown> = { blocos: [{ id: '1', blockType: 'texto', corpo: null }] }
    traduzir(campos, { blocos: [{ id: '1', blockType: 'texto', corpo: 'Olá' }] }, destino)
    expect((destino.blocos as { corpo: string }[])[0].corpo).toBe('EN:Olá')
  })

  it('lista inteira por língua, vazia no destino: copia a estrutura portuguesa (sem ids) e traduz os textos', () => {
    const campos: CampoInfo[] = [{ name: 'itens', type: 'array', localized: true, fields: [{ name: 'texto', type: 'text' }, { name: 'imagem', type: 'upload' }] }]
    const destino: Record<string, unknown> = { itens: [] }
    traduzir(campos, { itens: [{ id: 'x', texto: 'Um', imagem: 4 }] }, destino)
    expect(destino.itens).toEqual([{ texto: 'EN:Um', imagem: 4 }])
  })

  // O Payload acrescenta um campo de texto «id» a cada lista e bloco. O DeepL devolve um identificador
  // tal como o recebe: a linha da língua ficava com o id da portuguesa e publicar falhava.
  it('o identificador de cada linha não é um texto: nunca vai ao tradutor nem se copia do português', () => {
    const campos: CampoInfo[] = [{ name: 'itens', type: 'array', localized: true, fields: [{ name: 'texto', type: 'text' }, { name: 'id', type: 'text' }] }]
    const destino: Record<string, unknown> = { itens: null }
    const r = traduzir(campos, { itens: [{ id: '6b1c57ed6a525f5160f1694c', texto: 'Um' }] }, destino)
    expect(r.pedidos.map((p) => p.texto)).toEqual(['Um'])
    expect(destino.itens).toEqual([{ texto: 'EN:Um' }])
  })

  it('textos do site: só os textos alterados em PT que ainda não têm tradução', () => {
    const campos: CampoInfo[] = [{ name: 'cabecalho', type: 'json', localized: true }]
    const destino: Record<string, unknown> = { cabecalho: { pesquisar: 'Search' } }
    traduzir(campos, { cabecalho: { marcar: 'Marque já', pesquisar: 'Procurar', vazio: '' } }, destino)
    expect(destino.cabecalho).toEqual({ pesquisar: 'Search', marcar: 'EN:Marque já' })
  })
})

describe('«Copiar do português» nos globais', () => {
  const campos: CampoInfo[] = [
    { name: 'titulo', type: 'text', localized: true },
    { name: 'imagem', type: 'upload', localized: true },
    { name: 'telefone', type: 'text' },
    { name: 'noticias', type: 'array', fields: [{ name: 'texto', type: 'textarea', localized: true }, { name: 'visivel', type: 'checkbox' }] },
    { name: 'carrossel', type: 'array', localized: true, fields: [{ name: 'imagem', type: 'upload' }] },
  ]

  it('copia os campos traduzíveis vazios na língua (textos, imagens, listas por língua) e deixa os preenchidos', () => {
    const pt = { titulo: 'Contactos', imagem: 7, telefone: '+351', noticias: [{ id: 'n1', texto: 'Notícia', visivel: true }], carrossel: [{ id: 'c1', imagem: 3 }] }
    const destino: Record<string, unknown> = { titulo: 'Contact us', imagem: null, telefone: '+351', noticias: [{ id: 'n1', texto: null, visivel: true }], carrossel: [] }
    const tocados = copiarDoPortugues(campos, pt, destino)
    expect(destino).toEqual({ titulo: 'Contact us', imagem: 7, telefone: '+351', noticias: [{ id: 'n1', texto: 'Notícia', visivel: true }], carrossel: [{ imagem: 3 }] })
    expect([...tocados].sort()).toEqual(['carrossel', 'imagem', 'noticias'])
  })

  it('com o português vazio não há nada a copiar', () => {
    const destino: Record<string, unknown> = { titulo: null }
    expect([...copiarDoPortugues(campos, { titulo: '' }, destino)]).toEqual([])
  })
})

describe('Campos que seguem o português (Horário)', () => {
  const campos: CampoInfo[] = [
    { name: 'nome', type: 'text', localized: true },
    { name: 'horario', type: 'text', localized: true, admin: { custom: { traduzirIguais: true } } },
    { name: 'codigoPostal', type: 'text', localized: true, admin: { custom: { copiar: true } } },
  ]
  const pt = { nome: 'Tavira', horario: 'Segunda a Sexta: 9h00 – 18h00', codigoPostal: '8800-740' }

  it('«Copiar do português» substitui uma tradução antiga do horário; o resto já preenchido fica', () => {
    const destino: Record<string, unknown> = { nome: 'Tavira (EN)', horario: '9.00 am – 6.00 pm', codigoPostal: '28001' }
    const tocados = copiarDoPortugues(campos, pt, destino)
    expect(destino).toEqual({ nome: 'Tavira (EN)', horario: 'Segunda a Sexta: 9h00 – 18h00', codigoPostal: '28001' })
    expect([...tocados]).toEqual(['horario'])
  })

  it('copia também para um texto vazio (\'\'), que o Payload dava como preenchido', () => {
    const destino: Record<string, unknown> = { nome: '', horario: '', codigoPostal: '' }
    copiarDoPortugues(campos, pt, destino)
    expect(destino).toEqual(pt)
  })

  it('depois de copiado, «Traduzir automaticamente» traduz o horário, mesmo numa ficha já traduzida', () => {
    const destino: Record<string, unknown> = { nome: 'Tavira', horario: pt.horario, codigoPostal: '8800-740' }
    const r = recolherTraducoes(campos, pt, destino, { iguaisMantidos: true })
    aplicarTraducoes(r.pedidos, falso(r.pedidos.map((p) => p.texto)))
    expect(destino).toEqual({ nome: 'Tavira', horario: 'EN:Segunda a Sexta: 9h00 – 18h00', codigoPostal: '8800-740' })
  })
})

describe('Campos com cópia do português (contactos, nomes, ligações)', () => {
  const cp = (c: CampoInfo): CampoInfo => ({ ...c, admin: { custom: { copiar: true } } })
  const campos: CampoInfo[] = [
    { name: 'nome', type: 'text', localized: true },
    cp({ name: 'morada', type: 'text', localized: true }),
    cp({ name: 'cidade', type: 'text', localized: true }),
    { type: 'row', fields: [cp({ name: 'telefone', type: 'text', localized: true }), cp({ name: 'email', type: 'email', localized: true })] },
    cp({ name: 'emailGeral', type: 'email', localized: true }),
  ]
  const pt = { nome: 'Lisboa', morada: 'Rua X, 1', cidade: 'Lisboa', telefone: '+351 210 000 000', email: 'pt@b.pt', emailGeral: 'geral@b.pt' }

  it('nunca vão ao tradutor automático', () => {
    const destino: Record<string, unknown> = {}
    const r = traduzir(campos, pt, destino)
    expect(r.pedidos).toHaveLength(1)
    expect(destino).toEqual({ nome: 'EN:Lisboa' })
  })

  it('«Copiar do português» copia os vazios e mantém os alterados nessa língua', () => {
    const destino: Record<string, unknown> = { email: 'en@b.pt' }
    copiarDoPortugues(campos, pt, destino)
    expect(destino).toEqual({ ...pt, email: 'en@b.pt' })
  })
})

describe('Listas inteiras por língua já com linhas na língua', () => {
  const campos: CampoInfo[] = [
    {
      name: 'faq',
      type: 'array',
      localized: true,
      fields: [
        { name: 'pergunta', type: 'text' },
        { name: 'cor', type: 'text', admin: { custom: { copiar: true } } },
      ],
    },
  ]
  it('traduz só os textos ainda iguais aos do PT; os escritos à mão e os campos copiados ficam', () => {
    const pt = { faq: [{ id: 'a', pergunta: 'Quanto custa?', cor: '#111111' }, { id: 'b', pergunta: 'Onde?', cor: '#222222' }] }
    const destino: Record<string, unknown> = { faq: [{ id: 'x', pergunta: 'Quanto custa?', cor: '#111111' }, { id: 'y', pergunta: 'Where exactly?', cor: '#222222' }] }
    const r = traduzir(campos, pt, destino)
    expect(r.pedidos).toHaveLength(1)
    expect(destino.faq).toEqual([{ id: 'x', pergunta: 'EN:Quanto custa?', cor: '#111111' }, { id: 'y', pergunta: 'Where exactly?', cor: '#222222' }])
    expect(r.tocados).toEqual(new Set(['faq']))
  })
})
