import { describe, expect, it, vi } from 'vitest'

import { CONSENTIMENTO_CONTACTO, textoConsentimento } from './consentimento'
import { avisoContactoLawflow, emailContacto } from './contacto'
import { chaveDoPedido, enviarPedidoLawflow, type PedidoLawflow } from './lawflow-intake'

const PEDIDO: PedidoLawflow = {
  form: 'CONTACT',
  name: 'Joana Ferreira',
  email: 'joana@exemplo.pt',
  phone: '',
  subject: 'Partilha',
  message: 'Preciso de ajuda com uma partilha de herança.',
  counterparty: null,
  preferences: { practiceArea: 'Família', period: null },
  consent: { text: textoConsentimento(CONSENTIMENTO_CONTACTO, true), privacyPolicyUrl: null, at: '2026-11-18T10:00:00.000Z' },
}

const opts = (fetchFake: unknown) => ({ fetch: fetchFake as typeof fetch, apiURL: 'http://localhost:8080', intakeKey: 'lvw_chave' })

describe('Site → CRM (fase 5)', () => {
  it('envia o pedido com a chave do website e a Idempotency-Key, só com os campos preenchidos', async () => {
    const fetchFake = vi.fn(async () => new Response(JSON.stringify({ reference: 'ref-1', receivedAt: '2026-11-18T10:00:01Z' }), { status: 201 }))
    await expect(enviarPedidoLawflow(PEDIDO, 'site-abc', opts(fetchFake))).resolves.toEqual({ ok: true, referencia: 'ref-1' })

    const [url, init] = fetchFake.mock.calls[0] as unknown as [string, RequestInit]
    expect(url).toBe('http://localhost:8080/api/v1/intake/prospects')
    const headers = init.headers as Record<string, string>
    expect(headers.authorization).toBe('Bearer lvw_chave')
    expect(headers['idempotency-key']).toBe('site-abc')
    const body = JSON.parse(String(init.body))
    expect(body).not.toHaveProperty('phone')
    expect(body).not.toHaveProperty('counterparty')
    expect(body.preferences).toEqual({ practiceArea: 'Família' })
    expect(body.consent.text).toContain('nos termos da Política de Privacidade')
    // Nada no pedido escolhe o escritório: é a chave.
    expect(body).not.toHaveProperty('tenantId')
    expect(headers).not.toHaveProperty('x-tenant-id')
  })

  it('uma recusa ou uma falha de ligação deixam o formulário seguir como antes', async () => {
    const recusa = vi.fn(async () => new Response(JSON.stringify({ code: 'FEATURE_DISABLED' }), { status: 403 }))
    await expect(enviarPedidoLawflow(PEDIDO, 'k', opts(recusa))).resolves.toEqual({ ok: false, motivo: 'HTTP 403 FEATURE_DISABLED' })

    const caiu = vi.fn(async () => {
      throw new TypeError('fetch failed')
    })
    await expect(enviarPedidoLawflow(PEDIDO, 'k', opts(caiu))).resolves.toEqual({ ok: false, motivo: 'falha de ligação' })

    await expect(enviarPedidoLawflow(PEDIDO, 'k', { apiURL: '', intakeKey: '' })).resolves.toEqual({ ok: false, motivo: 'sem configuração' })
  })

  it('usa a chave do formulário e cria uma quando falta ou é inválida', () => {
    expect(chaveDoPedido('0b1c2d3e-aaaa-bbbb-cccc-123456789abc')).toBe('site-0b1c2d3e-aaaa-bbbb-cccc-123456789abc')
    expect(chaveDoPedido('')).toMatch(/^site-[0-9a-f-]{36}$/)
    expect(chaveDoPedido('<script>')).toMatch(/^site-[0-9a-f-]{36}$/)
  })

  it('o aviso ao escritório não leva o conteúdo do pedido', () => {
    const aviso = avisoContactoLawflow('http://localhost:5173')
    const completo = emailContacto({ nome: 'Joana Ferreira', email: 'joana@exemplo.pt', assunto: 'Partilha', mensagem: 'Preciso de ajuda.' })
    expect(completo.text).toContain('Joana Ferreira')
    for (const parte of [aviso.subject, aviso.text, aviso.html]) {
      expect(parte).not.toContain('Joana')
      expect(parte).not.toContain('Partilha')
      expect(parte).not.toContain('Preciso de ajuda')
    }
    expect(aviso.text).toContain('http://localhost:5173/potenciais-clientes')
  })
})
