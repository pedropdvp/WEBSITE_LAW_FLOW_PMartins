import { describe, expect, it } from 'vitest'

import { imagemDoLogotipo, logotipos, logotiposDoRodape, segundoLogotipo } from './logotipo'

const gif = { url: '/api/media/file/logo.gif', alt: 'Logotipo', mimeType: 'image/gif', width: 375, height: 233 }
const mp4 = { url: '/api/media/file/logo.mp4', alt: '', mimeType: 'video/mp4' }

describe('logotipos (Início → Cabeçalho)', () => {
  it('lê a versão do modo claro e a do modo escuro, imagem ou vídeo', () => {
    const r = logotipos({ logotipoAnimadoClaro: gif, logotipoAnimado: mp4 }, 'Escritório')
    expect(r.claro).toEqual({ tipo: 'imagem', url: gif.url, alt: 'Logotipo', width: 375, height: 233 })
    expect(r.escuro).toMatchObject({ tipo: 'video', url: mp4.url, alt: 'Escritório' })
  })

  it('usa o endereço quando não há ficheiro e reconhece imagens pela extensão', () => {
    const r = logotipos(
      { logotipoAnimadoClaroURL: 'https://cdn.exemplo.pt/logo.png?v=2', logotipoAnimadoURL: ' https://cdn.exemplo.pt/logo.webm ' },
      'Escritório',
    )
    expect(r.claro).toMatchObject({ tipo: 'imagem', url: 'https://cdn.exemplo.pt/logo.png?v=2' })
    expect(r.escuro).toMatchObject({ tipo: 'video', url: 'https://cdn.exemplo.pt/logo.webm' })
  })

  it('"Visível" desligado ou sem dados: nenhum logotipo', () => {
    expect(logotipos({ logotipoAnimadoVisivel: false, logotipoAnimadoClaro: gif }, 'E')).toEqual({ claro: null, escuro: null })
    expect(logotipos(null, 'E')).toEqual({ claro: null, escuro: null })
  })

  it('a imagem para o ícone e a partilha é a do modo claro, ou a do escuro se a do claro for vídeo', () => {
    expect(imagemDoLogotipo(logotipos({ logotipoAnimadoClaro: gif, logotipoAnimado: mp4 }, 'E'))?.url).toBe(gif.url)
    expect(imagemDoLogotipo(logotipos({ logotipoAnimadoClaro: mp4, logotipoAnimado: gif }, 'E'))?.url).toBe(gif.url)
    expect(imagemDoLogotipo(logotipos({ logotipoAnimado: mp4 }, 'E'))).toBeNull()
  })
})

describe('segundo logotipo (Início → Cabeçalho)', () => {
  const png = { url: '/api/media/file/b.png', alt: 'B', mimeType: 'image/png', width: 300, height: 100 }
  it('só imagens; escondido ou sem ficheiro: nenhum', () => {
    expect(segundoLogotipo({ segundoLogotipoClaro: png })).toMatchObject({ claro: { url: png.url, alt: 'B' }, escuro: null, espaco: 0 })
    expect(segundoLogotipo({ segundoLogotipoClaro: png, segundoLogotipoVisivel: false })).toBeNull()
    expect(segundoLogotipo({ segundoLogotipoClaro: mp4 })).toBeNull()
    expect(segundoLogotipo({})).toBeNull()
  })
  it('espaço entre 0 e 64 px', () => {
    expect(segundoLogotipo({ segundoLogotipoClaro: png, logotiposEspaco: 200 })?.espaco).toBe(64)
    expect(segundoLogotipo({ segundoLogotipoClaro: png, logotiposEspaco: -3 })?.espaco).toBe(0)
  })
})

describe('logotipos do rodapé (Definições › Rodapé)', () => {
  const claro = { url: '/c.png', alt: '', mimeType: 'image/png' }
  const escuro = { url: '/e.png', alt: '', mimeType: 'image/png' }
  it('os visíveis, pela ordem, com o nome como texto alternativo', () => {
    const r = logotiposDoRodape({
      logotipos: [
        { id: 'a', nome: 'Law Flow', claro, escuro, link: ' https://lawflow.pt ' },
        { id: 'b', nome: 'Escondido', claro, visivel: false },
        { id: 'c', nome: 'Só claro', claro },
      ],
    })
    expect(r.map((l) => l.id)).toEqual(['a', 'c'])
    expect(r[0]).toMatchObject({ claro: { url: '/c.png', alt: 'Law Flow' }, escuro: { url: '/e.png' }, link: 'https://lawflow.pt' })
    expect(r[1]).toMatchObject({ escuro: null, link: null })
  })
  it('barra escondida: nenhum; só a versão do modo escuro serve nos dois modos', () => {
    expect(logotiposDoRodape({ logotiposVisiveis: false, logotipos: [{ nome: 'X', claro }] })).toEqual([])
    expect(logotiposDoRodape({ logotipos: [{ nome: 'X', escuro }] })[0]).toMatchObject({ claro: { url: '/e.png' }, escuro: null })
  })
})

describe('logotipos do rodapé: o mesmo ficheiro nos dois modos', () => {
  it('conta como versão do modo escuro (sem placa branca)', () => {
    const f = { url: '/m.png', alt: '', mimeType: 'image/png' }
    expect(logotiposDoRodape({ logotipos: [{ nome: 'AI Flow', claro: f, escuro: f }] })[0].escuro).toMatchObject({ url: '/m.png', alt: 'AI Flow' })
  })
})
