import { beforeEach, describe, expect, it, vi } from 'vitest'

import { textosPT } from '@/i18n/site/pt'

import { enviarContacto } from './actions'

// Só as fronteiras são falsas: a base de dados, o pedido HTTP e o envio de email.
const envio = vi.hoisted(() => ({ sendEmail: vi.fn(), erro: vi.fn() }))

vi.mock('@/lib/lingua', () => ({ linguaAtual: async () => 'pt' }))
vi.mock('@/lib/limite-envios', () => ({ criarLimite: () => () => false, ipDoPedido: async () => '203.0.113.7' }))
vi.mock('@/lib/lawflow-intake', () => ({ intakeConfigurado: () => false, chaveDoPedido: () => 'x', enviarPedidoLawflow: vi.fn() }))
vi.mock('@/lib/site-data', () => ({
  getTextos: async () => textosPT,
  getNomeEscritorio: async () => 'Escritório Exemplo',
  linksEm: async () => [],
  getCMS: async () => ({
    findGlobal: async ({ slug }: { slug: string }) => (slug === 'emails' ? { emailPrincipal: 'geral@escritorio.example' } : {}),
    sendEmail: envio.sendEmail,
    logger: { error: envio.erro, info: vi.fn(), warn: vi.fn() },
  }),
}))

function pedido() {
  const f = new FormData()
  for (const [k, v] of Object.entries({ nome: 'Ana Teste', email: 'ana@cliente.example', assunto: 'Consulta', mensagem: 'Mensagem de teste com mais de dez letras.', consentimento: 'sim' })) f.set(k, v)
  return f
}

describe('Contacto: só há sucesso quando a mensagem segue (REL-01)', () => {
  beforeEach(() => vi.clearAllMocks())

  it('sem fornecedor de email, mostra erro e regista-o', async () => {
    envio.sendEmail.mockResolvedValue(null)
    const r = await enviarContacto({ estado: 'inicio' }, pedido())
    expect(r).toEqual({ estado: 'erro', mensagem: textosPT.formulario.erroGeral })
    expect(envio.erro).toHaveBeenCalled()
  })

  it('com o email aceite, mostra sucesso', async () => {
    envio.sendEmail.mockResolvedValue({ messageId: '1' })
    expect((await enviarContacto({ estado: 'inicio' }, pedido())).estado).toBe('ok')
  })
})
