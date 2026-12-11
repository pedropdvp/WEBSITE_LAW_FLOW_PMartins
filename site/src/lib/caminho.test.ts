import { describe, expect, it } from 'vitest'

import { caminhoSeguro } from './caminho'

describe('Pré-visualização: só caminhos do próprio site', () => {
  it('aceita caminhos do site', () => {
    for (const c of ['/', '/sobre-nos', '/equipa/ana-ferreira', '/areas-de-pratica#area-direito-civil']) expect(caminhoSeguro(c)).toBe(c)
  })
  it('recusa outros sites e valores vazios', () => {
    for (const c of ['https://exemplo.pt', '//exemplo.pt', '/\\exemplo.pt', 'javascript:alert(1)', '', null, undefined]) expect(caminhoSeguro(c)).toBe('/')
  })
})
