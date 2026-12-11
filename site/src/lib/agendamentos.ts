/** Agendamentos: opções, datas em hora de Lisboa e exportação (cópia de segurança). */

/**
 * Modalidades da consulta. «Presencial» usa o escritório indicado no
 * agendamento, qualquer que seja (Definições > Escritórios). As duas últimas
 * são as antigas, de um escritório fixo: ficam para os agendamentos que já as
 * têm e não aparecem nos novos.
 */
export const MODALIDADES = [
  { label: 'Presencial (no escritório indicado)', value: 'presencial' },
  { label: 'Videochamada', value: 'video' },
  { label: 'Presencial em Lisboa', value: 'lisboa' },
  { label: 'Presencial no Porto', value: 'porto' },
] as const
export const MODALIDADES_ANTIGAS: readonly string[] = ['lisboa', 'porto']

export const ESTADOS_AGENDAMENTO = [
  // Pedido feito no site, ainda sem data: o escritório contacta o cliente para a marcar.
  { label: 'Pré-agendamento (por confirmar)', value: 'pre-agendamento' },
  { label: 'Marcado', value: 'marcado' },
  { label: 'Confirmado', value: 'confirmado' },
  { label: 'Realizado', value: 'realizado' },
  { label: 'Cancelado', value: 'cancelado' },
  { label: 'Faltou', value: 'faltou' },
] as const

/** Resposta ao Assistente do site «Fala em nome de…». */
export const EM_NOME_DE = [
  { label: 'Particular', value: 'particular' },
  { label: 'Empresa', value: 'empresa' },
] as const

/** Período do dia preferido para a consulta (pré-agendamento). */
export const PERIODOS = [
  { label: 'Manhã', value: 'manha' },
  { label: 'Tarde', value: 'tarde' },
  { label: 'Sem preferência', value: 'indiferente' },
] as const

export const ORIGENS = [
  { label: 'Site (agendamento online)', value: 'site' },
  { label: 'Telefone', value: 'telefone' },
  { label: 'Email', value: 'email' },
  { label: 'Presencial', value: 'presencial' },
] as const

const FUSO = 'Europe/Lisbon'

/** Diferença (minutos) entre a hora de Lisboa e UTC num dado instante: 0 no inverno, 60 no verão. */
function desvioLisboa(instante: Date): number {
  const partes = new Intl.DateTimeFormat('en-US', { timeZone: FUSO, timeZoneName: 'shortOffset' }).formatToParts(instante)
  const nome = partes.find((p) => p.type === 'timeZoneName')?.value ?? 'GMT'
  const m = /GMT([+-])(\d{1,2})(?::(\d{2}))?/.exec(nome)
  if (!m) return 0
  return (m[1] === '-' ? -1 : 1) * (Number(m[2]) * 60 + Number(m[3] ?? 0))
}

/**
 * Início (ou, com fimDoDia, o fim exclusivo) de um dia AAAA-MM-DD em hora de
 * Lisboa, como instante UTC.
 */
export function diaLisboaParaUTC(dia: string, fimDoDia = false): Date {
  const [a, m, d] = dia.split('-').map(Number)
  const utc = Date.UTC(a, m - 1, d + (fimDoDia ? 1 : 0))
  // Duas passagens: o desvio pode mudar no próprio dia (mudança de hora).
  let t = utc - desvioLisboa(new Date(utc)) * 60_000
  t = utc - desvioLisboa(new Date(t)) * 60_000
  return new Date(t)
}

const rotuloDe = (lista: readonly { label: string; value: string }[], v: unknown) => lista.find((o) => o.value === v)?.label ?? (v ? String(v) : '')

type Ref = { nome?: string; email?: string } | number | string | null | undefined
const nomeDe = (r: Ref) => (r && typeof r === 'object' ? (r.nome ?? r.email ?? '') : r ? `#${r}` : '')

/** Uma célula CSV: aspas, e proteção contra fórmulas (=, +, -, @) ao abrir no Excel. */
export function celulaCSV(v: unknown): string {
  let s = v == null ? '' : String(v)
  // Um telefone (+351 912 345 678) não é fórmula; tudo o resto que comece por = + - @ é neutralizado.
  if (/^[=@\t\r]/.test(s) || (/^[+-]/.test(s) && !/^[+-][\d ]+$/.test(s))) s = `'${s}`
  return /[";\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

/** +351912345678 → +351 912 345 678: com espaços, o Excel mostra-o como texto e não perde o +. */
export function telefoneCSV(v: unknown): string {
  const t = typeof v === 'string' ? v.replace(/\s/g, '') : ''
  const m = /^(\+\d{1,3}?)(\d{3})(\d{3})(\d{3})$/.exec(t)
  return m ? `${m[1]} ${m[2]} ${m[3]} ${m[4]}` : t
}

const DIA: Intl.DateTimeFormatOptions = { day: '2-digit', month: '2-digit', year: 'numeric' }
const dataLisboa = (iso: unknown, opcoes: Intl.DateTimeFormatOptions) =>
  iso ? new Intl.DateTimeFormat('pt-PT', { timeZone: FUSO, ...opcoes }).format(new Date(String(iso))) : ''

/** CSV para o Excel em português: separador ";" e BOM UTF-8 (acentos corretos). */
export function agendamentosParaCSV(docs: Record<string, unknown>[]): string {
  const cabecalho = [
    'Data', 'Hora', 'Duração (min)', 'Estado', 'Modalidade', 'Escritório', 'Origem', 'Área de prática', 'Em nome de', 'Empresa',
    'Data preferida', 'Período preferido', 'Advogado', 'Responsável', 'Nome do cliente', 'Email', 'Telefone', 'NIF', 'Consentimento RGPD', 'Contraparte', 'Tema', 'Notas internas', 'Criado em',
  ]
  const linhas = docs.map((d) => [
    dataLisboa(d.inicio, DIA),
    dataLisboa(d.inicio, { timeStyle: 'short' }),
    d.duracao,
    rotuloDe(ESTADOS_AGENDAMENTO, d.estado),
    rotuloDe(MODALIDADES, d.modalidade),
    nomeDe(d.escritorio as Ref),
    rotuloDe(ORIGENS, d.origem),
    nomeDe(d.area as Ref),
    rotuloDe(EM_NOME_DE, d.emNomeDe),
    d.empresa,
    dataLisboa(d.dataPreferida, DIA),
    rotuloDe(PERIODOS, d.periodoPreferido),
    nomeDe(d.advogado as Ref),
    nomeDe(d.responsavel as Ref),
    d.nome,
    d.email,
    telefoneCSV(d.telefone),
    d.nif,
    d.consentimentoRGPD ? 'Sim' : 'Não',
    d.contraparte,
    d.assunto,
    d.notas,
    dataLisboa(d.createdAt, { ...DIA, hour: '2-digit', minute: '2-digit' }),
  ])
  return String.fromCharCode(0xfeff) + [cabecalho, ...linhas].map((l) => l.map(celulaCSV).join(';')).join('\r\n') + '\r\n'
}
