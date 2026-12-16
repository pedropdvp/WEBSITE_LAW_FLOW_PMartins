import { describe, expect, it } from 'vitest'

import { FONTES_MENU, FONTES_TEXTO, FONTES_TITULOS, fontesCSS } from './fontes'
import { fundoCabecalho, fundoFaixaConfianca, fundoPagina, fundoHero, fundoRodape, fundoSite } from './fundo'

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

describe('fundoFaixaConfianca', () => {
  const foto = { url: '/f.webp', alt: '' }
  it('«tema» deixa a faixa como está', () => {
    expect(fundoFaixaConfianca({ tipo: 'tema', transparencia: 50 }, null, null)).toMatchObject({ classes: [], estilo: {}, foto: null })
  })
  it('cor: variáveis da faixa e opacidade a partir da transparência', () => {
    const r = fundoFaixaConfianca({ tipo: 'cor', corClaro: '#112233', corEscuro: '#001122', transparencia: 25 }, null, null)
    expect(r.classes).toEqual(['trust-com-cor'])
    expect(r.estilo).toEqual({ '--trust-fundo-claro': '#112233', '--trust-fundo-escuro': '#001122', '--trust-opacidade': '0.75' })
  })
  it('fotografia: sem véu claro, com a posição e a opacidade', () => {
    const r = fundoFaixaConfianca({ tipo: 'fotografia', posicao: 'topo', transparencia: 40 }, null, foto)
    expect(r.classes).toEqual(['trust-com-foto'])
    expect(r.foto).toEqual(foto)
    expect(r.posicao).toBe('center top')
    expect(r.estilo).toEqual({ '--trust-opacidade': '0.6' })
  })
  it('hero: usa o fundo de Definições › Fundo', () => {
    const r = fundoFaixaConfianca({ tipo: 'hero' }, { tipo: 'fotografia', veu: 30 }, foto)
    expect(r.classes).toEqual(['trust-com-foto'])
    expect(r.estilo['--trust-opacidade']).toBe('1')
  })
  it('transparência fora de 0–100 é limitada', () => {
    expect(fundoFaixaConfianca({ tipo: 'fotografia', transparencia: 250 }, null, foto).estilo['--trust-opacidade']).toBe('0')
    expect(fundoFaixaConfianca({ tipo: 'fotografia', transparencia: -5 }, null, foto).estilo['--trust-opacidade']).toBe('1')
  })
  it('fotografia sem imagem fica como o tema', () => {
    expect(fundoFaixaConfianca({ tipo: 'fotografia' }, null, null).classes).toEqual([])
  })
})

describe('Fundo da página (Menus › cada página)', () => {
  it('sem escolha ou «Cor do Tema»: a página fica como está', () => {
    expect(fundoPagina(null, null)).toMatchObject({ classes: [], estilo: {}, foto: null })
    expect(fundoPagina({ tipo: 'tema', corClaro: '#ffffff' }, foto)).toMatchObject({ classes: [], foto: null })
  })
  it('cor: guarda as duas cores e a opacidade pela transparência', () => {
    const r = fundoPagina({ tipo: 'cor', corClaro: '#fdf6e3', corEscuro: '#10243a', transparencia: 25 }, null)
    expect(r.classes).toEqual(['pg-fundo-cor'])
    expect(r.estilo).toEqual({ '--pgf-fundo-claro': '#fdf6e3', '--pgf-fundo-escuro': '#10243a', '--pgf-opacidade': '0.75' })
  })
  it('cor sem nenhuma cor válida: fica como está', () => {
    expect(fundoPagina({ tipo: 'cor', corClaro: 'azul' }, null).classes).toEqual([])
  })
  it('fotografia: véu entre 50 e 90% e posição', () => {
    const r = fundoPagina({ tipo: 'fotografia', posicao: 'baixo', veu: 70, transparencia: 0 }, foto)
    expect(r.classes).toEqual(['pg-fundo-foto'])
    expect(r.foto).toEqual(foto)
    expect(r.posicao).toBe('center bottom')
    expect(r.estilo).toEqual({ '--pgf-veu': '0.7', '--pgf-opacidade': '1' })
    expect(fundoPagina({ tipo: 'fotografia', veu: 10 }, foto).estilo['--pgf-veu']).toBe('0.5')
    expect(fundoPagina({ tipo: 'fotografia', veu: 99 }, foto).estilo['--pgf-veu']).toBe('0.9')
    expect(fundoPagina({ tipo: 'fotografia' }, foto).estilo['--pgf-veu']).toBe('0.7')
  })
  it('transparência fora de 0–100 é limitada; fotografia sem imagem fica como está', () => {
    expect(fundoPagina({ tipo: 'fotografia', transparencia: 300 }, foto).estilo['--pgf-opacidade']).toBe('0')
    expect(fundoPagina({ tipo: 'cor', corClaro: '#ffffff', transparencia: -1 }, null).estilo['--pgf-opacidade']).toBe('1')
    expect(fundoPagina({ tipo: 'fotografia' }, null).classes).toEqual([])
  })
})

describe('Fundo do cabeçalho (Início › Cabeçalho)', () => {
  it('sem escolha ou «Cor do Tema»: nada muda', () => {
    expect(fundoCabecalho(null, null)).toMatchObject({ classes: [], estilo: {}, foto: null })
    expect(fundoCabecalho({ tipo: 'tema', corClaro: '#ffffff' }, foto, { transparente: true }).classes).toEqual([])
  })
  it('«Transparente» só vale na barra do topo', () => {
    expect(fundoCabecalho({ tipo: 'transparente' }, null, { transparente: true }).classes).toEqual(['hdr-fundo-transp'])
    expect(fundoCabecalho({ tipo: 'transparente' }, null).classes).toEqual([])
  })
  it('cor: variáveis --hdrf-… e opacidade pela transparência', () => {
    const r = fundoCabecalho({ tipo: 'cor', corClaro: '#fdf6e3', corEscuro: '#10243a', transparencia: 40 }, null)
    expect(r.classes).toEqual(['hdr-fundo-cor'])
    expect(r.estilo).toEqual({ '--hdrf-fundo-claro': '#fdf6e3', '--hdrf-fundo-escuro': '#10243a', '--hdrf-opacidade': '0.6' })
  })
  it('fotografia: véu, posição e opacidade', () => {
    const r = fundoCabecalho({ tipo: 'fotografia', posicao: 'topo', veu: 80 }, foto)
    expect(r.classes).toEqual(['hdr-fundo-foto'])
    expect(r.foto).toEqual(foto)
    expect(r.estilo).toEqual({ '--hdrf-veu': '0.8', '--hdrf-opacidade': '1' })
    expect(fundoCabecalho({ tipo: 'fotografia' }, null).classes).toEqual([])
  })
})
