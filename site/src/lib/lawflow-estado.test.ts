import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { describe, expect, it } from 'vitest'

import { Plataforma } from '@/globals/Plataforma'

import { estadoLawflow, type ConfigLawflow } from './lawflow-estado'

const VAZIA: ConfigLawflow = { authority: '', clientId: '', apiURL: '', webURL: '', intakeKey: '' }
const COMPLETA: ConfigLawflow = {
  authority: 'http://localhost:8080/oidc',
  clientId: 'website-backoffice',
  apiURL: 'http://localhost:8080',
  webURL: 'http://localhost:5173',
  intakeKey: 'lvw_chave-de-teste',
}
const ESCRITORIO = '0b1c2d3e-aaaa-bbbb-cccc-123456789abc'

describe('Estado da ligação ao LawFlow (fase 6)', () => {
  it('sem nada configurado está desligado e diz o que falta, peça a peça', () => {
    const { estado, verificacoes } = estadoLawflow(VAZIA, null)
    expect(estado).toBe('desligado')
    expect(verificacoes.every((v) => !v.ok)).toBe(true)
    expect(verificacoes.find((v) => v.chave === 'ligacao')?.falta).toEqual([
      'LAWFLOW_AUTHORITY',
      'LAWFLOW_CLIENT_ID',
      'LAWFLOW_API_URL',
      'LAWFLOW_WEB_URL',
    ])
    expect(verificacoes.find((v) => v.chave === 'pedidos')?.falta).toEqual(['LAWFLOW_API_URL', 'LAWFLOW_INTAKE_KEY'])
  })

  it('com parte configurada está incompleto; com tudo, ligado', () => {
    expect(estadoLawflow(COMPLETA, null).estado).toBe('incompleto')
    expect(estadoLawflow(VAZIA, ESCRITORIO).estado).toBe('incompleto')
    expect(estadoLawflow({ ...COMPLETA, intakeKey: '' }, ESCRITORIO).estado).toBe('incompleto')

    const ligado = estadoLawflow(COMPLETA, ESCRITORIO)
    expect(ligado.estado).toBe('ligado')
    expect(ligado.verificacoes.every((v) => v.ok && v.falta.length === 0)).toBe(true)
  })

  it('nunca mostra os valores, só os nomes do que falta', () => {
    const texto = JSON.stringify([estadoLawflow(COMPLETA, ESCRITORIO), estadoLawflow({ ...COMPLETA, apiURL: '' }, null)])
    for (const valor of [COMPLETA.authority, COMPLETA.clientId, COMPLETA.webURL, COMPLETA.intakeKey, ESCRITORIO]) {
      expect(texto).not.toContain(valor)
    }
  })
})

describe('A base traz o CRM e o ERP desligados por omissão (fase 6)', () => {
  const raiz = resolve(__dirname, '../..')

  it('o .env.example deixa todas as variáveis LAWFLOW_* vazias', () => {
    const linhas = readFileSync(resolve(raiz, '.env.example'), 'utf8')
      .split(/\r?\n/)
      .filter((l) => l.startsWith('LAWFLOW_'))
    expect(linhas.map((l) => l.split('=')[0]).sort()).toEqual([
      'LAWFLOW_API_URL',
      'LAWFLOW_AUTHORITY',
      'LAWFLOW_CLIENT_ID',
      'LAWFLOW_INTAKE_KEY',
      'LAWFLOW_WEB_URL',
    ])
    expect(linhas.every((l) => l.endsWith('='))).toBe(true)
  })

  it('o escritório no LawFlow não tem valor por omissão e o seed não o liga', () => {
    const campos = JSON.stringify(Plataforma.fields)
    expect(campos).toContain('"name":"lawflowEscritorio"')
    const campo = (Plataforma.fields as unknown as Array<{ fields?: Array<{ name?: string; defaultValue?: unknown }> }>)
      .flatMap((f) => f.fields ?? [])
      .find((f) => f.name === 'lawflowEscritorio')
    expect(campo).toBeDefined()
    expect(campo?.defaultValue).toBeUndefined()

    const seed = readFileSync(resolve(raiz, '../content/seed.json'), 'utf8')
    expect(seed).not.toMatch(/lawflow/i)
  })
})
