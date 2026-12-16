import { describe, expect, it } from 'vitest'

import { varsCoresDestaque } from './cores-destaque'

describe('Cores do título e do subtítulo do destaque', () => {
  it('sem escolha, nada muda', () => {
    expect(varsCoresDestaque(null)).toEqual({})
    expect(varsCoresDestaque({ tituloCorClaro: '', subtituloCorEscuro: null })).toEqual({})
  })
  it('uma variável por cor escolhida, por modo', () => {
    expect(varsCoresDestaque({ tituloCorClaro: '#1b3a5c', tituloCorEscuro: '#ffffff', subtituloCorClaro: '#4a5568' })).toEqual({
      '--hero-titulo-claro': '#1b3a5c',
      '--hero-titulo-escuro': '#ffffff',
      '--hero-subtitulo-claro': '#4a5568',
    })
  })
  it('ignora valores que não são #rrggbb', () => {
    expect(varsCoresDestaque({ tituloCorClaro: 'red', subtituloCorClaro: 'url(x)' })).toEqual({})
  })
})
