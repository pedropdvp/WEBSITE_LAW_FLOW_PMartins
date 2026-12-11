import { afterEach, describe, expect, it, vi } from 'vitest'

const original = { ...process.env }
const SEGREDO = 'x'.repeat(40)

/** Carrega env.ts de novo com estas variáveis (o módulo lê process.env ao arrancar). */
async function comVariaveis(vars: Record<string, string | undefined>) {
  vi.resetModules()
  process.env = { ...original, ...vars }
  return import('./env')
}

afterEach(() => {
  process.env = { ...original }
  vi.resetModules()
})

describe('Arranque seguro em produção', () => {
  const producao = {
    NODE_ENV: 'production',
    PAYLOAD_SECRET: SEGREDO,
    NEXT_PUBLIC_SERVER_URL: 'https://escritorio-exemplo.pt',
    DATABASE_URL: 'postgres://std:outra-palavra-passe@db.exemplo.pt:5432/website_lfp',
    AUTH_ALLOW_LOCAL_LOGIN: 'false',
  }

  it('aceita uma configuração de produção correta', async () => {
    const { assertSafeConfig } = await comVariaveis(producao)
    expect(() => assertSafeConfig()).not.toThrow()
  })

  it('na pré-produção (fora do Google) aceita o login por email e palavra-passe', async () => {
    const { assertSafeConfig } = await comVariaveis({ ...producao, AUTH_ALLOW_LOCAL_LOGIN: 'true', SITE_INDEXAR: 'false' })
    expect(() => assertSafeConfig()).not.toThrow()
  })

  it('recusa segredo curto, login local no site público, http e a palavra-passe de desenvolvimento', async () => {
    for (const [vars, erro] of [
      [{ PAYLOAD_SECRET: 'curto' }, /PAYLOAD_SECRET/],
      [{ AUTH_ALLOW_LOCAL_LOGIN: 'true' }, /AUTH_ALLOW_LOCAL_LOGIN/],
      [{ NEXT_PUBLIC_SERVER_URL: 'http://escritorio-exemplo.pt' }, /https/],
      [{ DATABASE_URL: 'postgres://std:std_dev_only@127.0.0.1:5460/website_lfp' }, /desenvolvimento/],
    ] as const) {
      const { assertSafeConfig } = await comVariaveis({ ...producao, ...vars })
      expect(() => assertSafeConfig()).toThrow(erro)
    }
  })
})
