import { describe, expect, it } from 'vitest'

import { repor } from './traducoes-servidor'

describe('Tradução automática: campo recusado volta ao que estava', () => {
  it('repõe um campo dentro de uma lista pelo caminho do Payload', () => {
    const antes = { noticias: [{ id: 'a', texto: null }], titulo: null }
    const destino = { noticias: [{ id: 'a', texto: 'Texto traduzido demasiado longo' }], titulo: 'Title' }
    expect(repor(destino, antes, 'noticias.0.texto')).toBe(true)
    expect(destino).toEqual({ noticias: [{ id: 'a', texto: null }], titulo: 'Title' })
  })

  it('caminho que não existe: não mexe e diz que não conseguiu', () => {
    const destino = { titulo: 'Title' }
    expect(repor(destino, {}, 'grupo.campo')).toBe(false)
    expect(destino).toEqual({ titulo: 'Title' })
  })
})
