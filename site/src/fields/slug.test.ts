import { describe, expect, it } from 'vitest'

import { slugNaLingua } from './common'

describe('Slug noutra língua', () => {
  it('vazio: gera-se do título traduzido', () => {
    expect(slugNaLingua({ valor: null, titulo: 'Civil law', slugPT: 'direito-civil' })).toBe('civil-law')
  })

  it('ainda igual ao português, com o título traduzido: segue o título', () => {
    expect(slugNaLingua({ valor: 'direito-civil', titulo: 'Civil law', slugPT: 'direito-civil' })).toBe('civil-law')
  })

  it('igual ao português e o título ainda por traduzir: fica (não há nada melhor)', () => {
    expect(slugNaLingua({ valor: 'direito-civil', titulo: 'Direito Civil', slugPT: 'direito-civil' })).toBe('direito-civil')
  })

  it('escrito à mão, diferente do português: fica como está (normalizado)', () => {
    expect(slugNaLingua({ valor: 'Civil Law Firm', titulo: 'Civil law', slugPT: 'direito-civil' })).toBe('civil-law-firm')
  })
})
