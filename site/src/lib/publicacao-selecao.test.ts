import { describe, expect, it } from 'vitest'

import { toPortugal } from '@/i18n/pt-PT'

import { consultaWhere, frasePublicacao, type RegistoSelecionado } from './publicacao-selecao'

const miguel: RegistoSelecionado = { id: 1, nome: 'Ana Ferreira', estado: 'publicado' }
const laura: RegistoSelecionado = { id: 2, nome: 'Rui Costa', estado: 'publicado' }
const rascunho: RegistoSelecionado = { id: 3, nome: 'Ana Sousa', estado: 'rascunho' }

describe('Listas: Publicar e Despublicar com o nome dos registos', () => {
  it('um registo: diz qual, pelo nome', () => {
    const f = frasePublicacao('despublicar', [miguel])
    expect(f.pergunta).toBe('Despublicar / tornar invisível o registo «Ana Ferreira»?')
    expect(f.lista).toEqual([])
    expect(f.nota).toMatch(/Deixa de aparecer no site/)
  })

  it('vários registos: conta e lista os nomes, sem "todos"', () => {
    const f = frasePublicacao('despublicar', [miguel, laura])
    expect(f.pergunta).toBe('Despublicar / tornar invisíveis os 2 registos selecionados?')
    expect(f.lista).toEqual(['Ana Ferreira', 'Rui Costa'])
    expect(f.pergunta).not.toMatch(/todos/)
  })

  it('os que já estão despublicados não contam e ficam na nota', () => {
    const f = frasePublicacao('despublicar', [miguel, rascunho])
    expect(f.pergunta).toBe('Despublicar / tornar invisível o registo «Ana Ferreira»?')
    expect(f.nota).toMatch(/«Ana Sousa» já está despublicado\./)
    expect(frasePublicacao('despublicar', [rascunho]).pergunta).toMatch(/já está despublicado; não há nada para despublicar/)
  })

  it('publicar: só os que ainda não estão publicados', () => {
    expect(frasePublicacao('publicar', [rascunho]).pergunta).toBe('Publicar / tornar visível o registo «Ana Sousa»?')
    expect(frasePublicacao('publicar', [miguel]).pergunta).toMatch(/já está publicado; não há nada para publicar/)
  })

  it('a consulta à API vai só aos registos selecionados', () => {
    expect(consultaWhere({ id: { in: [1, 2] } })).toBe('where%5Bid%5D%5Bin%5D%5B0%5D=1&where%5Bid%5D%5Bin%5D%5B1%5D=2')
  })

  it('listas vazias e botões de criar em PT-PT, sem «você» nem «novo(a)»', async () => {
    const { ptPT } = await import('@/i18n/pt-PT')
    const g = ptPT.translations.general
    expect(g.noResultsDescription).toBe('Ainda não há registos, ou nenhum corresponde aos filtros indicados acima.')
    expect(g.createNewLabel).toBe('Criar {{label}}')
    for (const t of [g.noResults, g.noResultsDescription, g.noResultsFound, g.createNewLabel, ptPT.translations.fields.newLabel]) {
      expect(t).not.toMatch(/você|\(a\)/i)
    }
  })

  it('as confirmações do Payload ficam em PT-PT', () => {
    expect(toPortugal('Você está prestes a deletar 1 Equipa')).toBe('Está prestes a eliminar 1 Equipa')
    expect(toPortugal('Tem certeza?')).toBe('Tem a certeza?')
    expect(toPortugal('Você deve ter sessão iniciada para fazer essa requisição')).toBe('Tem de ter sessão iniciada para fazer esse pedido')
    expect(toPortugal('Não tem permissão para acessar essa página.')).toBe('Não tem permissão para aceder a essa página.')
    expect(toPortugal('Esse campo tem as seguintes seleções inválidas:')).toBe('Este campo tem as seguintes seleções inválidas:')
  })
})
