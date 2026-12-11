/**
 * Rascunho do pré-agendamento guardado no navegador (pedido de 12-11-2026):
 * quem recarrega a página ou volta mais tarde não perde o que já escreveu.
 *
 * RGPD: fica só neste navegador (nunca vai para o servidor), dura 7 dias e
 * apaga-se ao enviar o pedido ou no botão «Apagar dados guardados». A descrição
 * do caso, o nome da outra parte e o consentimento nunca se guardam: o
 * consentimento dá-se sempre de novo, no momento do envio.
 */

export const CHAVE_RASCUNHO = 'wsb-pre-agendamento'
export const VALIDADE_RASCUNHO_MS = 7 * 24 * 60 * 60 * 1000

/** Campos de texto que se guardam. Fora: assunto, contraparte, consentimento. */
export const CAMPOS_GUARDADOS = ['dataPreferida', 'nome', 'email', 'telefone', 'empresa', 'nif'] as const
type CampoGuardado = (typeof CAMPOS_GUARDADOS)[number]

export type Rascunho = {
  respostas: { assunto?: string | null; quem?: string | null; onde?: string | null }
  advogado: string
  periodo: string
  campos: Partial<Record<CampoGuardado, string>>
}

const MAXIMO = 200
const texto = (v: unknown) => (typeof v === 'string' ? v.slice(0, MAXIMO) : '')

/** O que se grava: só os campos permitidos, aparados, com a data de gravação. */
export function criarRascunho(r: Rascunho, agora = Date.now()): string | null {
  const campos: Rascunho['campos'] = {}
  for (const c of CAMPOS_GUARDADOS) {
    const v = texto(r.campos[c]).trim()
    if (v) campos[c] = v
  }
  const respostas = {
    assunto: texto(r.respostas.assunto) || null,
    quem: texto(r.respostas.quem) || null,
    onde: texto(r.respostas.onde) || null,
  }
  const vazio = !respostas.assunto && !respostas.quem && !respostas.onde && !r.advogado && Object.keys(campos).length === 0
  if (vazio) return null
  return JSON.stringify({ v: 1, guardadoEm: agora, respostas, advogado: texto(r.advogado), periodo: texto(r.periodo), campos })
}

/** O rascunho guardado, ou null se não existir, estiver estragado ou tiver passado o prazo. */
export function lerRascunho(guardado: string | null | undefined, agora = Date.now()): Rascunho | null {
  if (!guardado) return null
  try {
    const d = JSON.parse(guardado) as Record<string, unknown>
    if (d.v !== 1 || typeof d.guardadoEm !== 'number' || agora - d.guardadoEm > VALIDADE_RASCUNHO_MS || agora < d.guardadoEm) return null
    const r = (d.respostas ?? {}) as Record<string, unknown>
    const c = (d.campos ?? {}) as Record<string, unknown>
    const campos: Rascunho['campos'] = {}
    for (const k of CAMPOS_GUARDADOS) if (texto(c[k])) campos[k] = texto(c[k])
    return {
      respostas: { assunto: texto(r.assunto) || null, quem: texto(r.quem) || null, onde: texto(r.onde) || null },
      advogado: texto(d.advogado),
      periodo: texto(d.periodo) || 'indiferente',
      campos,
    }
  } catch {
    return null
  }
}
