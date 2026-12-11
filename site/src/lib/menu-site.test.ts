import { describe, expect, it } from 'vitest'

import { destinoDe, temDestinoPT, textoNaLingua } from './menu-site'

describe('Menu do site: entradas em várias línguas', () => {
  it('o destino lê-se do português e, sem ele, de qualquer língua', () => {
    expect(destinoDe('/equipa')).toBe('/equipa')
    expect(destinoDe({ pt: '/equipa', en: null })).toBe('/equipa')
    // Gravada só em inglês (antes da correção): o destino continua a reconhecer-se.
    expect(destinoDe({ en: '/agendamento' })).toBe('/agendamento')
    expect(destinoDe(null)).toBe('')
  })

  it('o texto vem na língua pedida, depois em português, depois em qualquer língua', () => {
    expect(textoNaLingua({ pt: 'Equipa', en: 'Team' }, 'en')).toBe('Team')
    expect(textoNaLingua({ pt: 'Equipa', en: '' }, 'en')).toBe('Equipa')
    expect(textoNaLingua({ en: 'Apointments' }, 'pt')).toBe('Apointments')
    expect(textoNaLingua('Início', 'fr')).toBe('Início')
  })

  it('sabe se a entrada tem destino em português', () => {
    expect(temDestinoPT({ pt: '/', en: null })).toBe(true)
    expect(temDestinoPT({ en: '/agendamento' })).toBe(false)
  })
})
