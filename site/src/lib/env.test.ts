import { describe, expect, it } from 'vitest'

import { comSSLVerificado } from './env'

describe('Ligação à base de dados: SSL explícito (DB-01)', () => {
  it('os modos que o pg trata como verify-full passam a dizê-lo', () => {
    for (const m of ['prefer', 'require', 'verify-ca']) {
      expect(comSSLVerificado(`postgres://u:p@h/db?sslmode=${m}&channel_binding=require`)).toBe('postgres://u:p@h/db?sslmode=verify-full&channel_binding=require')
    }
  })
  it('o resto fica como está', () => {
    for (const u of ['postgres://u:p@127.0.0.1:5460/db', 'postgres://u:p@h/db?sslmode=disable', 'postgres://u:p@h/db?a=1&sslmode=verify-full', '']) expect(comSSLVerificado(u)).toBe(u)
  })
})
