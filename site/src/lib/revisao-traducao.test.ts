import { describe, expect, it } from 'vitest'

import type { CampoInfo } from './estado-traducao'
import { aposAcao, aposGravacao, lerAlvo, reporTextosPT, visivelNoSite } from './revisao-traducao'

describe('Revisão das traduções: regras', () => {
  it('o site só mostra traduções sem registo (feitas pelo Sócio) ou aprovadas', () => {
    expect(visivelNoSite(null)).toBe(true)
    expect(visivelNoSite('aprovada')).toBe(true)
    expect(visivelNoSite('automatica')).toBe(false)
    expect(visivelNoSite('revista')).toBe(false)
  })

  it('Assistente ou Advogado: marcar como revista deixa à espera do Sócio; não pode aprovar', () => {
    expect(aposAcao('revista', false)).toBe('revista')
    expect(aposAcao('aprovar', false)).toBeNull()
  })

  it('Sócio: rever ou aprovar dá logo o OK final', () => {
    expect(aposAcao('revista', true)).toBe('aprovada')
    expect(aposAcao('aprovar', true)).toBe('aprovada')
  })

  it('Assistente ou Advogado que altera uma tradução visível no site: volta a precisar do Sócio', () => {
    expect(aposGravacao(null, false)).toBe('revista')
    expect(aposGravacao('aprovada', false)).toBe('revista')
    // Ainda por rever: fica como está até alguém a marcar como revista.
    expect(aposGravacao('automatica', false)).toBe('automatica')
    expect(aposGravacao('revista', false)).toBe('revista')
  })

  it('o Sócio grava sem mudar o estado', () => {
    expect(aposGravacao(null, true)).toBeNull()
    expect(aposGravacao('automatica', true)).toBe('automatica')
    expect(aposGravacao('aprovada', true)).toBe('aprovada')
  })

  it('lê a ficha: coleção:id ou global:slug', () => {
    expect(lerAlvo('areas:12')).toEqual({ tipo: 'colecao', slug: 'areas', id: '12' })
    expect(lerAlvo('global:pagina-contactos')).toEqual({ tipo: 'global', slug: 'pagina-contactos' })
    expect(lerAlvo('areas')).toBeNull()
    expect(lerAlvo('../x:1')).toBeNull()
  })
})

describe('Revisão das traduções: o site em português enquanto não houver OK', () => {
  const campos: CampoInfo[] = [
    { name: 'nome', type: 'text', localized: true },
    { name: 'slug', type: 'text', localized: true },
    { name: 'imagem', type: 'upload', localized: true },
    { name: 'faq', type: 'array', fields: [{ name: 'pergunta', type: 'text', localized: true }, { name: 'ordem', type: 'number' }] },
    { type: 'tabs', tabs: [{ name: 'seo', fields: [{ name: 'titulo', type: 'text', localized: true }] }] },
  ]

  it('repõe os textos e o slug em português; imagens e campos não traduzíveis ficam', () => {
    const doc = {
      nome: 'Civil Law',
      slug: 'civil-law',
      imagem: { id: 9, url: '/en.jpg' },
      faq: [{ id: 'a', pergunta: 'Question?', ordem: 1 }],
      seo: { titulo: 'SEO EN' },
    }
    const pt = { nome: 'Direito Civil', slug: 'direito-civil', imagem: 3, faq: [{ id: 'a', pergunta: 'Pergunta?', ordem: 1 }], seo: { titulo: 'SEO PT' } }
    reporTextosPT(campos, doc, pt)
    expect(doc).toEqual({
      nome: 'Direito Civil',
      slug: 'direito-civil',
      imagem: { id: 9, url: '/en.jpg' },
      faq: [{ id: 'a', pergunta: 'Pergunta?', ordem: 1 }],
      seo: { titulo: 'SEO PT' },
    })
  })
})

describe('Tradução por aprovar: listas inteiras por língua', () => {
  it('o site mostra a lista do português (linhas, ordem e textos)', () => {
    const campos = [{ name: 'blocos', type: 'blocks', localized: true, blocks: [{ slug: 'texto', fields: [{ name: 'titulo', type: 'text' }] }] }] as unknown as Parameters<typeof reporTextosPT>[0]
    const doc: Record<string, unknown> = { blocos: [{ id: 'en1', blockType: 'texto', titulo: 'Only EN' }] }
    const pt = { blocos: [{ id: 'p1', blockType: 'texto', titulo: 'Um' }, { id: 'p2', blockType: 'texto', titulo: 'Dois' }] }
    reporTextosPT(campos, doc, pt)
    expect(doc.blocos).toEqual(pt.blocos)
  })
})
