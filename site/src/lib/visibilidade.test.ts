import { describe, expect, it } from 'vitest'

import { caminhoEscondido, caminhoLimpo, escondidosDe, NADA_ESCONDIDO } from './visibilidade'
import { ALVOS_VISIBILIDADE, ehAlvoVisibilidade } from './visibilidade-alvos'

describe('«Visível no site» desligado: o que sai do site', () => {
  it('nada escondido: tudo abre', () => {
    expect(caminhoEscondido('/equipa', NADA_ESCONDIDO)).toBe(false)
  })

  it('Equipa escondida: a lista e as fichas dos advogados', () => {
    const e = escondidosDe(['equipa'])
    expect(caminhoEscondido('/equipa', e)).toBe(true)
    expect(caminhoEscondido('/equipa/ana-ferreira', e)).toBe(true)
    expect(caminhoEscondido('/equipa/?x=1#topo', e)).toBe(true)
    expect(caminhoEscondido('/equipamentos', e)).toBe(false)
    expect(caminhoEscondido('/areas-de-pratica', e)).toBe(false)
  })

  it('uma página por blocos escondida: só o próprio endereço', () => {
    const e = escondidosDe(['honorarios'])
    expect(caminhoEscondido('/honorarios', e)).toBe(true)
    expect(caminhoEscondido('/honorarios/outra', e)).toBe(false)
  })

  it('Contactos escondido; endereços externos e o Início nunca', () => {
    const e = escondidosDe([], true)
    expect(caminhoEscondido('/contactos', e)).toBe(true)
    expect(caminhoEscondido('https://www.linkedin.com/company/x', e)).toBe(false)
    expect(caminhoEscondido('/', escondidosDe(['equipa', 'artigos']))).toBe(false)
  })

  it('caminhos limpos', () => {
    expect(caminhoLimpo('/artigos/?p=2')).toBe('/artigos')
    expect(caminhoLimpo('/')).toBe('/')
    expect(caminhoLimpo('//evil.example')).toBeNull()
    expect(caminhoLimpo('mailto:x@y.pt')).toBeNull()
  })

  it('interruptores que mudam logo: listas, Início e Redes sociais', () => {
    expect(Object.keys(ALVOS_VISIBILIDADE)).toEqual(['agendamento', 'equipa', 'areas-de-pratica', 'artigos', 'inicio', 'redes-sociais'])
    expect(ehAlvoVisibilidade('equipa')).toBe(true)
    expect(ehAlvoVisibilidade('users')).toBe(false)
  })
})
