import { describe, expect, it } from 'vitest'

import { safeReturnTo } from '@/auth/session'
import { caminhoSeguro } from './caminho'

describe('Pré-visualização: só caminhos do próprio site', () => {
  it('aceita caminhos do site', () => {
    for (const c of ['/', '/sobre-nos', '/equipa/ana-ferreira', '/areas-de-pratica#area-direito-civil']) expect(caminhoSeguro(c)).toBe(c)
  })
  it('recusa outros sites e valores vazios', () => {
    for (const c of ['https://exemplo.pt', '//exemplo.pt', '/\\exemplo.pt', 'javascript:alert(1)', '', null, undefined]) expect(caminhoSeguro(c)).toBe('/')
  })
})

describe('Redirecionamento aberto (SEC-01)', () => {
  // O navegador remove tabs e mudanças de linha do endereço: «/\t/outro» passa a «//outro».
  const maus = ['/\t/outro.example', '/\n/outro.example', '/\r/outro.example', '/\t\\outro.example', '/caminho\nSet-Cookie: x=1']
  it('a pré-visualização recusa caracteres de controlo', () => {
    for (const c of maus) expect(caminhoSeguro(c)).toBe('/')
  })
  it('o regresso do login também os recusa', () => {
    for (const c of maus) expect(safeReturnTo(c)).toBe('/admin')
    expect(safeReturnTo('/admin/collections/users?x=1')).toBe('/admin/collections/users?x=1')
    expect(safeReturnTo(null)).toBe('/admin')
  })
})
