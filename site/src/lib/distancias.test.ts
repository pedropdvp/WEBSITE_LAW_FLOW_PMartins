import { describe, expect, it } from 'vitest'

import { distanciasInicio, estiloTamanho, px, varsDistancias } from './distancias'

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
  it('as distâncias de Início com alcance vão para a página ou para todas as páginas', () => {
    const d = { barraParaDestaque: '16', barraParaDestaqueAlcance: 'todas', fimParaRodape: '24', fimParaRodapeAlcance: 'inicio', destaqueParaFaixa: '8' }
    const { locais, gerais } = distanciasInicio(d)
    expect(gerais).toEqual({ '--d-g-barra-para-destaque': '16px' })
    expect(locais).toEqual({ '--d-fim-para-rodape': '24px', '--d-destaque-para-faixa': '8px' })
  })
  it('«Por defeito» num campo com alcance não gera nada, nem com «todas»', () => {
    const { locais, gerais } = distanciasInicio({ barraParaDestaque: 'padrao', barraParaDestaqueAlcance: 'todas' })
    expect(gerais).toEqual({})
    expect(locais).toEqual({})
    expect(distanciasInicio(null)).toEqual({ locais: {}, gerais: {} })
  })
  it('tamanho de letra com entrelinha', () => {
    expect(estiloTamanho('20')).toEqual({ fontSize: '20px', lineHeight: 1.4 })
  })
})
