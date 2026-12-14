import { defineConfig } from 'vitest/config'
import tsconfigPaths from 'vite-tsconfig-paths'

/**
 * Testes com o Payload e uma base de dados real, só de testes (pnpm test:integracao).
 * A base tem de acabar em «_integracao»: os testes escrevem e apagam registos.
 * Criar uma vez, com o PostgreSQL local ligado (pnpm db:up), e preencher pelas migrações
 * (segundos; sem elas, o Payload cria o esquema sozinho, o que no Windows demora muitos minutos):
 *   docker compose exec -T postgres psql -U std -d postgres -c "create database website_lfp_integracao"
 *   $env:DATABASE_URL='postgres://std:std_dev_only@127.0.0.1:5460/website_lfp_integracao'; pnpm payload migrate
 */
const base = process.env.DATABASE_URL_INTEGRACAO ?? 'postgres://std:std_dev_only@127.0.0.1:5460/website_lfp_integracao'
if (!/_integracao(\?|$)/.test(base)) throw new Error('DATABASE_URL_INTEGRACAO tem de apontar para uma base de testes (nome acabado em _integracao).')

export default defineConfig({
  plugins: [tsconfigPaths()],
  test: {
    environment: 'node',
    include: ['tests/integracao/**/*.int.ts'],
    testTimeout: 60_000,
    hookTimeout: 180_000,
    fileParallelism: false,
    env: {
      DATABASE_URL: base,
      PAYLOAD_SECRET: 'segredo-de-teste-com-mais-de-32-caracteres-123',
      NEXT_PUBLIC_SERVER_URL: 'http://localhost:3300',
      AUTH_ALLOW_LOCAL_LOGIN: 'true',
      BLOB_READ_WRITE_TOKEN: '',
      SMTP_HOST: '',
    },
  },
})
