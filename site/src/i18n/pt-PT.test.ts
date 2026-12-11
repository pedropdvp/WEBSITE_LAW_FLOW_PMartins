import { describe, expect, it } from 'vitest'

import { ptPT, toPortugal } from './pt-PT'

describe('Back-office em português de Portugal', () => {
  it('troca o gerúndio do Brasil por "a + infinitivo"', () => {
    expect(toPortugal('Criando - Rede social')).toBe('A criar - Rede social')
    expect(toPortugal('Salvando...')).toBe('A guardar...')
    expect(toPortugal('Excluindo documento')).toBe('A eliminar documento')
    expect(toPortugal('está carregando')).toBe('está a carregar')
  })

  it('trata "você" e o vocabulário do Brasil', () => {
    expect(toPortugal('Você não tem permissão para realizar essa ação.')).toBe('Não tem permissão para realizar essa ação.')
    expect(toPortugal('Salvar')).toBe('Guardar')
    expect(toPortugal('Painel de Controle')).toBe('Painel de Controlo')
  })

  it('conta os registos selecionados no singular e no plural ("2 selecionados")', () => {
    const geral = ptPT.translations.general as Record<string, string>
    expect(geral.selectedCount_one).toBe('{{count}} {{label}} selecionado')
    expect(geral.selectedCount_other).toBe('{{count}} {{label}} selecionados')
    // O resto das traduções gerais continua lá.
    expect(geral.selectAll).toBe('Selecione tudo {{count}} {{label}}')
  })
})
