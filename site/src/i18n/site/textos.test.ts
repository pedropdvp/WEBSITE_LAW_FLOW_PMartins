import { describe, expect, it } from 'vitest'

import { fmt, juntarTextos, TEXTOS } from './index'
import { textosPT } from './pt'

const variaveis = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort()

describe('Textos fixos do site', () => {
  it('EN, FR e ES têm exatamente as mesmas chaves do português, todas preenchidas', () => {
    for (const lingua of ['en', 'fr', 'es'] as const) {
      const t = TEXTOS[lingua]
      expect(Object.keys(t).sort()).toEqual(Object.keys(textosPT).sort())
      for (const [seccao, textos] of Object.entries(textosPT)) {
        const traduzidos = t[seccao as keyof typeof t] as Record<string, string>
        expect(Object.keys(traduzidos).sort(), `${lingua}.${seccao}`).toEqual(Object.keys(textos).sort())
        for (const [chave, pt] of Object.entries(textos)) {
          expect(traduzidos[chave].trim(), `${lingua}.${seccao}.${chave}`).not.toBe('')
          // As mesmas variáveis ({nome}, {escritorio}…) em todas as línguas.
          expect(variaveis(traduzidos[chave]), `${lingua}.${seccao}.${chave}`).toEqual(variaveis(pt))
        }
      }
    }
  })

  it('fmt substitui as variáveis', () => {
    expect(fmt('Os advogados da {escritorio}', { escritorio: 'Escritório Exemplo' })).toBe('Os advogados da Escritório Exemplo')
    expect(fmt('{nome}: página inicial', {})).toBe(': página inicial')
  })

  it('o texto do back-office substitui o do dicionário; vazio não', () => {
    const t = juntarTextos(TEXTOS.en, { menu: { ligar: 'Phone us', fechar: '  ' }, desconhecida: { x: 'y' } })
    expect(t.menu.ligar).toBe('Phone us')
    expect(t.menu.fechar).toBe('Close menu')
    expect(t.rodape.titulo).toBe('Find us')
    expect('desconhecida' in t).toBe(false)
  })
})
