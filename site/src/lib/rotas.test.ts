import { describe, expect, it } from 'vitest'

import { caminhoNaLingua, lerCaminho, type MapaSlugs, SEGMENTOS, versaoNaLingua } from './rotas'

const mapa: MapaSlugs = {
  paginas: {
    'sobre-nos': { pt: 'sobre-nos', en: 'about-us', fr: 'a-propos' },
    'about-us': { pt: 'sobre-nos', en: 'about-us', fr: 'a-propos' },
    'a-propos': { pt: 'sobre-nos', en: 'about-us', fr: 'a-propos' },
  },
  areas: {
    'imigracao-e-nacionalidade': { pt: 'imigracao-e-nacionalidade', en: 'immigration-and-nationality' },
    'immigration-and-nationality': { pt: 'imigracao-e-nacionalidade', en: 'immigration-and-nationality' },
  },
}

describe('Endereço pedido → caminho interno', () => {
  it('PT fica como está', () => {
    expect(lerCaminho('/equipa/ana-ferreira')).toEqual({ lingua: 'pt', interno: '/equipa/ana-ferreira', prefixoPT: false })
    expect(lerCaminho('/')).toEqual({ lingua: 'pt', interno: '/', prefixoPT: false })
  })

  it('outras línguas: tira o prefixo e põe o segmento fixo em português; o slug fica como veio', () => {
    expect(lerCaminho('/en/practice-areas/immigration-and-nationality')).toMatchObject({ lingua: 'en', interno: '/areas-de-pratica/immigration-and-nationality' })
    expect(lerCaminho('/fr/equipe/ana-ferreira')).toMatchObject({ lingua: 'fr', interno: '/equipa/ana-ferreira' })
    expect(lerCaminho('/es/cita')).toMatchObject({ lingua: 'es', interno: '/agendamento' })
    expect(lerCaminho('/en')).toMatchObject({ lingua: 'en', interno: '/' })
    expect(lerCaminho('/en/about-us')).toMatchObject({ lingua: 'en', interno: '/about-us' })
  })

  it('/pt/… é assinalado para redirecionar para o endereço sem prefixo', () => {
    expect(lerCaminho('/pt/equipa')).toEqual({ lingua: 'pt', interno: '/equipa', prefixoPT: true })
  })
})

describe('Caminho interno → endereço na língua', () => {
  it('traduz o segmento fixo e o slug, com prefixo', () => {
    expect(caminhoNaLingua('/areas-de-pratica/imigracao-e-nacionalidade', 'en', mapa)).toBe('/en/practice-areas/immigration-and-nationality')
    expect(caminhoNaLingua('/sobre-nos', 'fr', mapa)).toBe('/fr/a-propos')
    expect(caminhoNaLingua('/equipa/ana-ferreira', 'es', mapa)).toBe('/es/equipo/ana-ferreira')
    expect(caminhoNaLingua('/', 'en', mapa)).toBe('/en')
  })

  it('sem tradução do slug, usa o português (o site mostra o conteúdo em PT)', () => {
    expect(caminhoNaLingua('/sobre-nos', 'es', mapa)).toBe('/es/sobre-nos')
    expect(caminhoNaLingua('/politica-de-cookies', 'en', mapa)).toBe('/en/politica-de-cookies')
  })

  it('volta ao português a partir de um slug de outra língua', () => {
    expect(caminhoNaLingua('/areas-de-pratica/immigration-and-nationality', 'pt', mapa)).toBe('/areas-de-pratica/imigracao-e-nacionalidade')
    expect(caminhoNaLingua('/en/about-us', 'pt', mapa)).toBe('/sobre-nos')
    expect(caminhoNaLingua('/en/about-us', 'fr', mapa)).toBe('/fr/a-propos')
  })

  it('mantém ?pesquisa e #âncora', () => {
    expect(caminhoNaLingua('/agendamento?area=fiscal#passo-2', 'en', mapa)).toBe('/en/book?area=fiscal#passo-2')
  })

  it('não mexe em endereços externos, mailto:, tel:, back-office, API e ficheiros', () => {
    for (const href of ['https://exemplo.pt/x', 'mailto:geral@exemplo.pt', 'tel:+351210000000', '/admin', '/api/media/file/a.pdf', '/brand/logo.png', '/llms.txt', '//cdn.exemplo.pt/a']) {
      expect(caminhoNaLingua(href, 'en', mapa)).toBe(href)
    }
  })

  it('ida e volta: cada segmento traduzido regressa ao português', () => {
    for (const pt of Object.keys(SEGMENTOS)) {
      for (const l of ['en', 'fr', 'es'] as const) {
        expect(lerCaminho(caminhoNaLingua(`/${pt}`, l)).interno).toBe(`/${pt}`)
      }
    }
  })
})

describe('Versão de uma página noutra língua (hreflang, sitemap, noindex)', () => {
  it('página com slug na língua: traduzida', () => {
    expect(versaoNaLingua('/sobre-nos', 'en', mapa)).toEqual({ href: '/en/about-us', traduzida: true })
    expect(versaoNaLingua('/areas-de-pratica/immigration-and-nationality', 'en', mapa)).toEqual({ href: '/en/practice-areas/immigration-and-nationality', traduzida: true })
  })

  it('página sem slug na língua: ainda por traduzir (o endereço usa o slug português)', () => {
    expect(versaoNaLingua('/sobre-nos', 'es', mapa)).toEqual({ href: '/es/sobre-nos', traduzida: false })
    expect(versaoNaLingua('/areas-de-pratica/imigracao-e-nacionalidade', 'fr', mapa)).toEqual({ href: '/fr/domaines-d-expertise/imigracao-e-nacionalidade', traduzida: false })
  })

  it('slug igual ao português (copiado com «Copiar do português») não conta como tradução', () => {
    const copiado: MapaSlugs = { areas: { 'direito-civil': { pt: 'direito-civil', en: 'direito-civil' } } }
    expect(versaoNaLingua('/areas-de-pratica/direito-civil', 'en', copiado).traduzida).toBe(false)
  })

  it('listas, advogados e contactos contam sempre como traduzidos; o português também', () => {
    for (const c of ['/', '/equipa', '/equipa/ana-ferreira', '/contactos', '/artigos', '/mapa-do-site']) expect(versaoNaLingua(c, 'fr', mapa).traduzida).toBe(true)
    expect(versaoNaLingua('/politica-de-cookies', 'pt', mapa)).toEqual({ href: '/politica-de-cookies', traduzida: true })
  })
})
