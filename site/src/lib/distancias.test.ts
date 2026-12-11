import { describe, expect, it } from 'vitest'

import { estiloTamanho, px, varsDistancias } from './distancias'

describe('distâncias e tamanhos', () => {
  it('«Por defeito» e vazio não mudam nada', () => {
    expect(px('padrao')).toBeNull()
    expect(px(null)).toBeNull()
    expect(px('')).toBeNull()
    expect(estiloTamanho('padrao')).toBeUndefined()
  })
  it('valores em px, incluindo 0', () => {
    expect(px('0')).toBe('0px')
    expect(px('24')).toBe('24px')
    expect(px('abc')).toBeNull()
    expect(px('9999')).toBeNull()
  })
  it('só as distâncias escolhidas viram variáveis CSS', () => {
    expect(varsDistancias({ migalhasParaTitulo: '8', tituloParaIntroducao: 'padrao', id: 'x' })).toEqual({ '--d-migalhas-para-titulo': '8px' })
    expect(varsDistancias(null)).toEqual({})
  })
  it('tamanho de letra com entrelinha', () => {
    expect(estiloTamanho('20')).toEqual({ fontSize: '20px', lineHeight: 1.4 })
  })
})
