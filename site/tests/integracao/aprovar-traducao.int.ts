import config from '@payload-config'
import { getPayload, handleEndpoints, type Payload } from 'payload'
import { beforeAll, describe, expect, it, vi } from 'vitest'

/**
 * Definições › Traduções: traduzir e depois aprovar uma ficha com rascunhos publica-a.
 * Os pedidos passam pela API, como no back-office.
 */

vi.hoisted(() => {
  process.env.TRADUTOR = 'simulado'
})

type Linha = { id: string }
type PorLingua = Partial<Record<'pt' | 'en' | 'fr' | 'es', Linha[]>>

const PALAVRA = 'palavra-passe-de-teste-1'
let payload: Payload
let token: string

async function chamar(caminho: 'automatica' | 'estado', corpo: Record<string, unknown>) {
  const r = await handleEndpoints({
    config,
    request: new Request(`http://localhost:3300/api/traducoes/${caminho}`, {
      method: 'POST',
      headers: { Authorization: `JWT ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(corpo),
    }),
  })
  return { estado: r.status, corpo: (await r.json()) as Record<string, unknown> }
}

beforeAll(async () => {
  payload = await getPayload({ config })
  const org = await payload.create({ collection: 'organizacoes', data: { nome: `Escritório de teste ${Date.now()}`, tipo: 'escritorio', ativo: true, permitirLogin: true }, overrideAccess: true })
  const email = `admin-${Date.now()}@escritorio.example`
  await payload.create({
    collection: 'users',
    // Administrador: passa as regras por funcionalidade (lib/modulos.ts), como a conta que usa as traduções.
    data: { nome: 'Administrador de teste', email, password: PALAVRA, perfil: 'admin', tipo: 'interno', organizacao: org.id, ativo: true },
    overrideAccess: true,
  })
  token = (await payload.login({ collection: 'users', data: { email, password: PALAVRA } })).token!
})

describe('Aprovar uma tradução', () => {
  it('cada língua fica com as suas linhas, e aprovar publica a ficha', async () => {
    const area = await payload.create({
      collection: 'areas',
      data: {
        nome: `Direito Fiscal ${Date.now()}`,
        visivel: true,
        subareas: [{ nome: 'Impostos sobre o rendimento' }, { nome: 'Impostos sobre o património' }],
        faq: [{ pergunta: 'Que prazos existem?', resposta: 'Depende do caso.' }],
        _status: 'published',
      } as never,
      overrideAccess: true,
    })
    const alvo = `areas:${area.id}`
    for (const lingua of ['en', 'fr']) expect(await chamar('automatica', { alvo, lingua })).toMatchObject({ estado: 200 })

    const doc = (await payload.findByID({ collection: 'areas', id: area.id, locale: 'all', draft: true, overrideAccess: true })) as unknown as { subareas: PorLingua; faq: PorLingua }
    for (const lista of [doc.subareas, doc.faq]) {
      const ids = (['pt', 'en', 'fr'] as const).flatMap((l) => (lista[l] ?? []).map((x) => x.id))
      expect(ids.length).toBeGreaterThan(0)
      // Um id que passou pelo tradutor vem alterado pelo simulado («[EN] …»); o DeepL devolve-o igual
      // ao do português, e publicar falhava com «id: Valor deve ser único».
      for (const id of ids) expect(id).toMatch(/^[0-9a-f]{24}$/)
      expect(new Set(ids).size).toBe(ids.length)
    }

    expect(await chamar('estado', { alvo, lingua: 'en', acao: 'aprovar' })).toMatchObject({ estado: 200 })
    const en = await payload.findByID({ collection: 'areas', id: area.id, locale: 'en', draft: false, overrideAccess: true })
    expect(en.nome).toContain('[EN]')
    expect(en._status).toBe('published')
  })
})
