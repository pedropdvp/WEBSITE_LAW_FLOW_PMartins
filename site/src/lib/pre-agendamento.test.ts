import { describe, expect, it } from 'vitest'

import { emailPreAgendamento, normalizarTelefone, validarPreAgendamento, type OpcoesPreAgendamento } from './pre-agendamento'

const opcoes: OpcoesPreAgendamento = { areas: [{ id: 2, advogados: [1, 3] }, { id: 5, advogados: [] }], atendimento: [{ valor: 'lisboa', escritorio: 1 }, { valor: 'porto', escritorio: 3 }, { valor: 'video', escritorio: null }] }
// 05-11-2026, 12:00 em Lisboa.
const AGORA = Date.parse('2026-11-05T12:00:00Z')

const pedido = (extra: Record<string, string> = {}) => {
  const f = new FormData()
  const base: Record<string, string> = {
    area: '2',
    emNomeDe: 'particular',
    atendimento: 'lisboa',
    nome: 'Ana  Sousa',
    email: 'Ana@Exemplo.pt',
    telefone: '912 345 678',
    consentimento: 'sim',
    t: String(AGORA - 60_000),
    ...extra,
  }
  for (const [k, v] of Object.entries(base)) f.set(k, v)
  return f
}

describe('Pré-agendamento no site', () => {
  it('aceita as três respostas ao Assistente e os dados mínimos', () => {
    const r = validarPreAgendamento(pedido(), opcoes, AGORA)
    expect(r).toEqual({
      ok: true,
      dados: {
        area: 2,
        emNomeDe: 'particular',
        modalidade: 'presencial',
        escritorio: 1,
        advogado: null,
        dataPreferida: null,
        periodo: 'indiferente',
        nome: 'Ana Sousa',
        email: 'ana@exemplo.pt',
        telefone: '+351912345678',
        nif: null,
        empresa: null,
        assunto: null,
        contraparte: null,
      },
    })
  })

  it('sem as respostas ao Assistente, diz qual falta', () => {
    const r = validarPreAgendamento(pedido({ area: '', emNomeDe: 'outro', atendimento: 'faro' }), opcoes, AGORA)
    expect(r.ok).toBe(false)
    if (!r.ok && !r.robo) expect(Object.keys(r.erros).sort()).toEqual(['area', 'atendimento', 'emNomeDe'])
  })

  it('o advogado tem de ser desta área; a empresa só conta em nome de uma empresa', () => {
    const errado = validarPreAgendamento(pedido({ advogado: '2' }), opcoes, AGORA)
    expect(!errado.ok && !errado.robo && errado.erros.advogado).toMatch(/advogados desta área/)
    const certo = validarPreAgendamento(pedido({ advogado: '3', emNomeDe: 'empresa', empresa: 'Exemplo, Lda.' }), opcoes, AGORA)
    expect(certo.ok && certo.dados).toMatchObject({ advogado: 3, emNomeDe: 'empresa', empresa: 'Exemplo, Lda.' })
    const particular = validarPreAgendamento(pedido({ empresa: 'Exemplo, Lda.' }), opcoes, AGORA)
    expect(particular.ok && particular.dados.empresa).toBeNull()
  })

  it('data preferida: a partir de amanhã (em Lisboa) e nos próximos 12 meses', () => {
    const erro = (d: string) => {
      const r = validarPreAgendamento(pedido({ dataPreferida: d }), opcoes, AGORA)
      return !r.ok && !r.robo ? r.erros.dataPreferida : null
    }
    expect(erro('2026-11-05')).toMatch(/amanhã/)
    expect(erro('2027-12-01')).toMatch(/12 meses/)
    expect(erro('amanhã')).toMatch(/válida/)
    expect(erro('2026-11-06')).toBeFalsy()
  })

  it('valida nome, email, telefone, NIF e consentimento', () => {
    const r = validarPreAgendamento(pedido({ nome: 'Ana', email: 'ana@', telefone: '12', nif: '123', consentimento: '' }), opcoes, AGORA)
    expect(!r.ok && !r.robo && Object.keys(r.erros).sort()).toEqual(['consentimento', 'email', 'nif', 'nome', 'telefone'])
  })

  it('telefone: +351 para números portugueses, 00 passa a +', () => {
    expect(normalizarTelefone('912 345 678')).toBe('+351912345678')
    expect(normalizarTelefone('0044 20 7946 0958')).toBe('+442079460958')
    expect(normalizarTelefone('+55 (11) 98765-4321')).toBe('+5511987654321')
    expect(normalizarTelefone('12345')).toBeNull()
  })

  it('robôs: campo-armadilha ou envio em menos de 3 segundos', () => {
    expect(validarPreAgendamento(pedido({ website: 'x' }), opcoes, AGORA)).toEqual({ ok: false, robo: true })
    expect(validarPreAgendamento(pedido({ t: String(AGORA - 1000) }), opcoes, AGORA)).toEqual({ ok: false, robo: true })
  })

  it('o email ao escritório não leva nome, área nem tema', () => {
    const e = emailPreAgendamento({ id: 42, atendimento: 'Por videochamada', periodo: 'manha', dataPreferida: '2026-11-10' }, 'https://x.pt/admin/collections/agendamentos/42')
    expect(e.subject).toBe('[Site] Pré-agendamento n.º 42')
    expect(e.text).toContain('Prefere ser atendido: Por videochamada')
    expect(e.text).toContain('Preferência de data: 10/11/2026, manhã')
    expect(e.html).toContain('href="https://x.pt/admin/collections/agendamentos/42"')
  })
})

describe('Pré-agendamento: escritórios', () => {
  it('qualquer escritório do site (ex.: Porto) é presencial nesse escritório; a videochamada não tem escritório', () => {
    const f = (atendimento: string) => {
      const d = new FormData()
      for (const [k, v] of Object.entries({ area: '2', emNomeDe: 'particular', atendimento, nome: 'Ana Sousa', email: 'ana@exemplo.pt', telefone: '912345678', consentimento: 'sim' })) d.set(k, v)
      return validarPreAgendamento(d, opcoes, AGORA)
    }
    expect(f('porto')).toMatchObject({ ok: true, dados: { modalidade: 'presencial', escritorio: 3 } })
    expect(f('video')).toMatchObject({ ok: true, dados: { modalidade: 'video', escritorio: null } })
    expect(f('coimbra').ok).toBe(false)
  })
})
