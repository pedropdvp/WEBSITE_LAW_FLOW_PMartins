/**
 * Site → CRM (plano CRM/ERP, fase 5): os formulários de Contactos e de Pré-agendamento
 * criam Potenciais Clientes no escritório do LexVision a que a chave deste website
 * pertence (POST /api/v1/intake/prospects). A chave (LAWFLOW_INTAKE_KEY) só existe no
 * servidor e é o que diz qual é o escritório: nada no pedido o escolhe.
 *
 * Sem chave, ou se o LexVision não responder, o formulário segue como antes (decisão D,
 * 2026-11-18): o visitante nunca perde o pedido. A mesma Idempotency-Key num segundo envio
 * do mesmo formulário não duplica o pedido.
 */
import { env } from '@/lib/env'

export type PedidoLawflow = {
  form: 'CONTACT' | 'PRE_BOOKING'
  name: string
  organization?: string | null
  email: string
  phone?: string | null
  taxId?: string | null
  subject?: string | null
  message?: string | null
  counterparty?: string | null
  preferences?: Partial<Record<'practiceArea' | 'modality' | 'office' | 'preferredDate' | 'period' | 'lawyer', string | null>>
  consent: { text: string; privacyPolicyUrl?: string | null; at: string }
  pageUrl?: string | null
}

export type ResultadoLawflow = { ok: true; referencia: string } | { ok: false; motivo: string }

const CHAVE_PEDIDO = /^[A-Za-z0-9._:-]{1,100}$/
const TEMPO_MAXIMO_MS = 8000

export function intakeConfigurado(): boolean {
  return Boolean(env.lawflow.apiURL && env.lawflow.intakeKey)
}

/** A chave de idempotência do formulário (criada no navegador quando o formulário abre), ou uma nova. */
export function chaveDoPedido(valor: FormDataEntryValue | null): string {
  const texto = typeof valor === 'string' ? valor.trim() : ''
  return CHAVE_PEDIDO.test(texto) ? `site-${texto}` : `site-${crypto.randomUUID()}`
}

/** Tira os campos vazios: o LexVision recebe só o que a pessoa preencheu. */
function limpo<T extends Record<string, unknown>>(valor: T): T {
  return Object.fromEntries(Object.entries(valor).filter(([, v]) => v !== null && v !== undefined && v !== '')) as T
}

export async function enviarPedidoLawflow(
  pedido: PedidoLawflow,
  chave: string,
  opts: { fetch?: typeof fetch; apiURL?: string; intakeKey?: string } = {},
): Promise<ResultadoLawflow> {
  const apiURL = opts.apiURL ?? env.lawflow.apiURL
  const intakeKey = opts.intakeKey ?? env.lawflow.intakeKey
  if (!apiURL || !intakeKey) return { ok: false, motivo: 'sem configuração' }
  const corpo = limpo({ ...pedido, preferences: pedido.preferences ? limpo(pedido.preferences) : undefined })
  try {
    const res = await (opts.fetch ?? fetch)(`${apiURL}/api/v1/intake/prospects`, {
      method: 'POST',
      headers: {
        authorization: `Bearer ${intakeKey}`,
        'idempotency-key': chave,
        'content-type': 'application/json',
        accept: 'application/json',
      },
      body: JSON.stringify(corpo),
      cache: 'no-store',
      signal: AbortSignal.timeout(TEMPO_MAXIMO_MS),
    })
    if (!res.ok) {
      const erro = (await res.json().catch(() => ({}))) as { code?: string }
      return { ok: false, motivo: `HTTP ${res.status}${erro.code ? ` ${erro.code}` : ''}` }
    }
    const recibo = (await res.json()) as { reference?: string }
    return recibo.reference ? { ok: true, referencia: recibo.reference } : { ok: false, motivo: 'resposta sem referência' }
  } catch (e) {
    return { ok: false, motivo: (e as Error).name === 'TimeoutError' ? 'sem resposta' : 'falha de ligação' }
  }
}
