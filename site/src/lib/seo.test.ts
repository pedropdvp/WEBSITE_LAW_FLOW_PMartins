import { describe, expect, it, vi } from 'vitest'

// seo.ts lê o back-office através de site-data e a língua do pedido em lingua.ts: aqui, valores fixos.
const lingua = vi.hoisted(() => ({ atual: 'pt' as 'pt' | 'en' | 'fr' }))
vi.mock('./lingua', () => ({ linguaAtual: async () => lingua.atual }))
vi.mock('./site-data', () => ({
  getGlobals: vi.fn(async () => ({ marca: { nome: 'Escritório Exemplo' }, inicio: null })),
  mediaURL: vi.fn(() => null),
  getLinguasAtivas: vi.fn(async () => ['pt', 'en', 'fr']),
  getMapaSlugs: vi.fn(async () => ({
    paginas: { 'sobre-nos': { pt: 'sobre-nos', en: 'about-us' }, 'about-us': { pt: 'sobre-nos', en: 'about-us' } },
  })),
}))

import type { Area } from '@/payload-types'

import { areaLD, jsonLdTexto, metadadosPagina, migalhasLD, textoSimples, textosSeparador } from './seo'

const rico = (...paragrafos: string[]) => ({
  root: { type: 'root', children: paragrafos.map((t) => ({ type: 'paragraph', children: [{ type: 'text', text: t }] })) },
})

describe('SEO', () => {
  it('descrição automática a partir do texto rico, cortada numa palavra', () => {
    expect(textoSimples(rico('Somos uma equipa.', 'Com 20 anos.'))).toBe('Somos uma equipa. Com 20 anos.')
    const longo = textoSimples(rico('palavra '.repeat(40)))!
    expect(longo.length).toBeLessThanOrEqual(155)
    expect(longo.endsWith('…')).toBe(true)
    expect(textoSimples(null)).toBeNull()
  })

  it('JSON-LD não deixa fechar o <script>', () => {
    expect(jsonLdTexto({ name: '</script><script>alert(1)</script>' })).not.toContain('</script>')
  })

  it('migalhas com posições e endereços absolutos', async () => {
    lingua.atual = 'pt'
    const m = (await migalhasLD([['Início', '/'], ['Equipa', '/equipa']])) as { itemListElement: { position: number; item: string }[] }
    expect(m.itemListElement.map((i) => i.position)).toEqual([1, 2])
    expect(m.itemListElement[1].item).toMatch(/^https?:\/\/.+\/equipa$/)
  })

  it('área: serviço e perguntas frequentes só com o que está visível', async () => {
    const area = {
      id: 1,
      nome: 'Direito Civil',
      slug: 'direito-civil',
      frase: 'Família e contratos.',
      subareas: [{ nome: 'Contratos', visivel: true }, { nome: 'Escondida', visivel: false }],
      faq: [{ pergunta: 'P1?', resposta: 'R1', visivel: true }, { pergunta: 'P2?', resposta: 'R2', visivel: false }],
    } as unknown as Area
    const [servico, faq] = (await areaLD(area)) as [Record<string, never>, { mainEntity: unknown[] }]
    expect(JSON.stringify(servico)).not.toContain('Escondida')
    expect(faq.mainEntity).toHaveLength(1)
    expect(await areaLD({ ...area, faq: [] } as Area)).toHaveLength(1)
  })

  it('em inglês, as migalhas levam aos endereços em inglês', async () => {
    lingua.atual = 'en'
    const m = (await migalhasLD([['Home', '/'], ['Team', '/equipa'], ['About us', '/about-us']])) as { itemListElement: { item: string }[] }
    expect(m.itemListElement.map((i) => new URL(i.item).pathname)).toEqual(['/en', '/en/team', '/en/about-us'])
  })

  it('metadados: canónico na língua, hreflang das línguas traduzidas e x-default em português', async () => {
    lingua.atual = 'en'
    const m = await metadadosPagina({ titulo: 'About us', caminho: '/about-us' })
    expect(m.alternates?.canonical).toBe('/en/about-us')
    expect(m.alternates?.languages).toEqual({ 'pt-PT': '/sobre-nos', en: '/en/about-us', 'x-default': '/sobre-nos' })
    expect(m.robots).toBeUndefined()
    expect(m.openGraph).toMatchObject({ locale: 'en_GB', alternateLocale: ['pt_PT'], url: '/en/about-us' })
  })

  it('metadados: página ainda por traduzir fica fora do índice nessa língua', async () => {
    lingua.atual = 'en'
    const m = await metadadosPagina({ titulo: 'Política de Cookies', caminho: '/politica-de-cookies' })
    expect(m.alternates?.canonical).toBe('/en/politica-de-cookies')
    expect(m.alternates?.languages).toEqual({ 'pt-PT': '/politica-de-cookies', 'x-default': '/politica-de-cookies' })
    expect(m.robots).toEqual({ index: false, follow: true })
  })

  it('metadados: listas e páginas fixas valem em todas as línguas ligadas', async () => {
    lingua.atual = 'fr'
    const m = await metadadosPagina({ titulo: 'Équipe', caminho: '/equipa' })
    expect(m.alternates?.canonical).toBe('/fr/equipe')
    expect(m.alternates?.languages).toEqual({ 'pt-PT': '/equipa', en: '/en/team', fr: '/fr/equipe', 'x-default': '/equipa' })
  })
})

describe('Texto do separador do navegador (Definições › Marca)', () => {
  it('sem texto próprio: a denominação na página Início e «Nome | Escritório Exemplo» nas outras', () => {
    expect(textosSeparador({ nome: 'Law Flow, Sociedade de Advogados' })).toEqual({ inicio: 'Law Flow, Sociedade de Advogados', sufixo: 'Escritório Exemplo' })
    expect(textosSeparador(null)).toEqual({ inicio: 'Escritório Exemplo', sufixo: 'Escritório Exemplo' })
  })
  it('com texto próprio: vale o escolhido (sem espaços a mais)', () => {
    expect(textosSeparador({ nome: 'X', tituloSeparador: '  Law Flow | Serviços Jurídicos | Paula Martins ', sufixoSeparador: 'Law Flow' })).toEqual({
      inicio: 'Law Flow | Serviços Jurídicos | Paula Martins',
      sufixo: 'Law Flow',
    })
    expect(textosSeparador({ nome: 'X', tituloSeparador: '   ' }).inicio).toBe('X')
  })
})
