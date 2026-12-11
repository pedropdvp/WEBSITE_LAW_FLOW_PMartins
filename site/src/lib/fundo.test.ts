import { describe, expect, it } from 'vitest'

import { FONTES_MENU, FONTES_TEXTO, FONTES_TITULOS, fontesCSS } from './fontes'
import { fundoHero, fundoRodape, fundoSite } from './fundo'

const foto = { url: '/api/media/file/fundo-1600x900.webp', alt: '' }

describe('Definições › Fundo: faixa de destaque da página Início', () => {
  it('«Cor do Tema» ou nada escolhido: a faixa fica como está', () => {
    expect(fundoHero(null, null)).toMatchObject({ classes: [], foto: null })
    expect(fundoHero({ tipo: 'tema', corClaro: '#ffffff' }, foto)).toMatchObject({ classes: [], foto: null })
  })

  it('outra cor: uma para cada modo; cores inválidas são ignoradas', () => {
    const f = fundoHero({ tipo: 'cor', corClaro: '#f4f1ea', corEscuro: '#0d1624' }, null)
    expect(f.classes).toEqual(['hero-fundo-cor'])
    expect(f.estilo).toEqual({ '--hero-fundo-claro': '#f4f1ea', '--hero-fundo-escuro': '#0d1624' })
    expect(fundoHero({ tipo: 'cor', corClaro: 'vermelho' }, null).classes).toEqual([])
  })

  it('fotografia: por baixo do conteúdo, com véu entre 0 e 90 %', () => {
    const f = fundoHero({ tipo: 'fotografia', ajuste: 'cobrir', posicao: 'topo', veu: 55 }, foto)
    expect(f).toMatchObject({ classes: ['hero-fundo-foto'], foto, mosaico: false, posicao: 'center top' })
    expect(f.estilo['--hero-veu']).toBe('0.55')
    expect(fundoHero({ tipo: 'fotografia', veu: 200 }, foto).estilo['--hero-veu']).toBe('0.9')
    expect(fundoHero({ tipo: 'fotografia', ajuste: 'repetir' }, foto).mosaico).toBe(true)
  })

  it('fotografia escolhida mas sem ficheiro (apagado): a faixa fica como está', () => {
    expect(fundoHero({ tipo: 'fotografia' }, null).foto).toBeNull()
  })
})

describe('Definições › Fundo: por trás de todo o site', () => {
  const foto = { url: '/f.webp', alt: '' }
  const capa = { url: '/capa.webp', alt: '' }

  it('fotografia só com «Em todo o website»; véu entre 80% e 90%', () => {
    expect(fundoSite({ tipo: 'fotografia', todoOSite: false }, foto)).toBeNull()
    expect(fundoSite({ tipo: 'fotografia', todoOSite: true, veu: 50 }, foto)).toMatchObject({ tipo: 'fotografia', veu: 0.8 })
  })

  it('vídeo: véu do primeiro ecrã entre 40% e 70%, por trás do texto entre 80% e 90%', () => {
    const v = fundoSite({ tipo: 'video', veu: 99, veuTopo: 10, videoNoTelemovel: true }, null, { src: '/v.mp4', capa })
    expect(v).toMatchObject({ tipo: 'video', src: '/v.mp4', veu: 0.9, veuTopo: 0.4, noTelemovel: true })
    expect(fundoSite({ tipo: 'video', veuTopo: 90 }, null, { src: '/v.mp4', capa })).toMatchObject({ veuTopo: 0.7, veu: 0.8, noTelemovel: false })
  })

  it('vídeo sem capa ou sem ficheiro, ou fundo escondido: nada', () => {
    expect(fundoSite({ tipo: 'video' }, null, { src: '/v.mp4', capa: null })).toBeNull()
    expect(fundoSite({ tipo: 'video' }, null, { src: null, capa })).toBeNull()
    expect(fundoSite({ tipo: 'video', visivel: false }, null, { src: '/v.mp4', capa })).toBeNull()
  })

  it('a faixa do Início não desenha fundo próprio com vídeo (o vídeo já está por trás)', () => {
    expect(fundoHero({ tipo: 'video' }, null).classes).toEqual([])
  })
})

describe('Definições › Tema › Fontes', () => {
  it('liga as variáveis do site às fontes escolhidas', () => {
    expect(fontesCSS('lora', 'inter')).toBe(':root{--font-serif-next:var(--fonte-lora);--font-sans-next:var(--fonte-inter);--font-menu-next:var(--font-sans-next);}')
  })

  it('sem escolha ou com um valor desconhecido: as fontes iniciais', () => {
    expect(fontesCSS(null, 'comic-sans', 'papyrus')).toBe(':root{--font-serif-next:var(--fonte-source-serif-4);--font-sans-next:var(--fonte-work-sans);--font-menu-next:var(--font-sans-next);}')
  })

  it('o menu pode ter fonte própria (ex.: Geist, Roboto Mono) ou seguir o texto', () => {
    expect(fontesCSS(null, null, 'geist')).toContain('--font-menu-next:var(--fonte-geist);')
    expect(fontesCSS('newsreader', 'hanken-grotesk', 'roboto-mono')).toBe(':root{--font-serif-next:var(--fonte-newsreader);--font-sans-next:var(--fonte-hanken-grotesk);--font-menu-next:var(--fonte-roboto-mono);}')
    expect(fontesCSS(null, 'roboto-mono')).toContain('--font-sans-next:var(--fonte-work-sans);')
    expect(fontesCSS(null, null, 'texto')).toContain('--font-menu-next:var(--font-sans-next);')
  })

  it('fontes para títulos, texto e menu (Geist e as parecidas com as do Origin), com as iniciais primeiro', () => {
    expect(FONTES_TITULOS.map((f) => f.value)).toEqual(['source-serif-4', 'playfair-display', 'lora', 'merriweather', 'eb-garamond', 'cormorant-garamond', 'geist', 'newsreader'])
    expect(FONTES_TEXTO.map((f) => f.value)).toEqual(['work-sans', 'inter', 'source-sans-3', 'lato', 'open-sans', 'nunito-sans', 'geist', 'hanken-grotesk'])
    expect(FONTES_MENU[0].value).toBe('texto')
    expect(FONTES_MENU.map((f) => f.value)).toContain('geist')
    // Monoespaçada só no menu, nunca no texto corrido.
    expect(FONTES_MENU.map((f) => f.value)).toContain('roboto-mono')
    expect(FONTES_TEXTO.map((f) => f.value)).not.toContain('roboto-mono')
  })
})

describe('fundoRodape', () => {
  const foto = { url: '/f.webp', alt: '' }
  it('tema: rodapé como está', () => {
    expect(fundoRodape({ tipo: 'tema' }, { tipo: 'fotografia', veu: 30 }, foto)).toMatchObject({ classes: [], foto: null })
  })
  it('hero: mesma fotografia, véu, posição e mosaico do Hero', () => {
    const r = fundoRodape({ tipo: 'hero', veu: 80 }, { tipo: 'fotografia', veu: 30, posicao: 'topo', ajuste: 'repetir' }, foto)
    expect(r.classes).toEqual(['ftr-fundo-foto'])
    expect(r.estilo).toEqual({ '--ftr-veu': '0.3' })
    expect(r).toMatchObject({ foto, mosaico: true, posicao: 'center top' })
  })
  it('hero com o fundo escondido: rodapé como está', () => {
    expect(fundoRodape({ tipo: 'hero' }, { tipo: 'cor', corClaro: '#112233', visivel: false }, null).classes).toEqual([])
  })
  it('outra cor do rodapé', () => {
    expect(fundoRodape({ tipo: 'cor', corClaro: '#112233', corEscuro: 'x' }, null, null)).toMatchObject({ classes: ['ftr-fundo-cor'], estilo: { '--ftr-fundo-claro': '#112233' } })
  })
})
