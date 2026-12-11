/**
 * Pré-agendamento no site: a pessoa responde ao Assistente (assunto, em nome
 * de quem, onde prefere ser atendida), deixa os seus dados e o escritório
 * contacta-a para marcar a data. Validação (servidor) e texto do aviso por
 * email, sem dependências do Payload, para se poder testar à parte.
 */
import { EM_NOME_DE, PERIODOS } from './agendamentos'
import { type Textos, textosPT } from '@/i18n/site/pt'

export type CampoPreAgendamento =
  | 'area'
  | 'emNomeDe'
  | 'atendimento'
  | 'advogado'
  | 'dataPreferida'
  | 'periodo'
  | 'nome'
  | 'email'
  | 'telefone'
  | 'nif'
  | 'empresa'
  | 'assunto'
  | 'contraparte'
  | 'consentimento'

/** Nos pedidos do site: presencial (num escritório) ou videochamada. */
export type Modalidade = 'presencial' | 'video'
export type EmNomeDe = (typeof EM_NOME_DE)[number]['value']
export type Periodo = (typeof PERIODOS)[number]['value']

export type DadosPreAgendamento = {
  area: number
  emNomeDe: EmNomeDe
  modalidade: Modalidade
  /** O escritório da consulta presencial. */
  escritorio: number | null
  advogado: number | null
  /** AAAA-MM-DD (dia em Lisboa) ou null. */
  dataPreferida: string | null
  periodo: Periodo
  nome: string
  email: string
  /** Com indicativo e sem espaços, ex.: +351912345678. */
  telefone: string
  nif: string | null
  empresa: string | null
  assunto: string | null
  contraparte: string | null
}

export type EstadoPreAgendamento =
  | { estado: 'inicio' }
  | { estado: 'ok'; mensagem: string }
  | { estado: 'erro'; mensagem: string; erros?: Partial<Record<CampoPreAgendamento, string>> }

/**
 * O que o site oferece neste momento: as áreas visíveis e, em cada uma, os
 * advogados responsáveis; e onde se pode ser atendido (cada escritório visível,
 * pelo endereço, e a videochamada, com escritorio null).
 */
export type OpcoesPreAgendamento = {
  areas: { id: number; advogados: number[] }[]
  atendimento: { valor: string; escritorio: number | null }[]
}

const EMAIL = /^[^\s@<>()[\],;:"]+@[^\s@<>()[\],;:"]+\.[^\s@<>()[\],;:"]{2,}$/
const DIA = /^\d{4}-\d{2}-\d{2}$/
export const SEGUNDOS_MINIMOS = 3

const limpar = (v: FormDataEntryValue | null) => (typeof v === 'string' ? v.trim() : '')
const umaLinha = (v: FormDataEntryValue | null) => limpar(v).replace(/\s+/g, ' ')
const inteiro = (v: string) => (/^\d{1,9}$/.test(v) ? Number(v) : null)

/** Hoje (AAAA-MM-DD) em hora de Lisboa. */
export function hojeEmLisboa(agora = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Lisbon' }).format(agora)
}

const somarDias = (dia: string, n: number) => {
  const [a, m, d] = dia.split('-').map(Number)
  return new Date(Date.UTC(a, m - 1, d + n)).toISOString().slice(0, 10)
}

/**
 * Telefone com indicativo, sem espaços. Um número português de 9 dígitos
 * (começado por 2, 3 ou 9) recebe +351; "00" no início passa a "+".
 */
export function normalizarTelefone(v: string): string | null {
  let t = v.replace(/[\s().-]/g, '')
  if (t.startsWith('00')) t = `+${t.slice(2)}`
  if (/^[239]\d{8}$/.test(t)) t = `+351${t}`
  return /^\+\d{8,15}$/.test(t) ? t : null
}

export function validarPreAgendamento(
  form: FormData,
  opcoes: OpcoesPreAgendamento,
  agora = Date.now(),
  /** Mensagens na língua do pedido (por omissão, português). */
  t: Textos = textosPT,
):
  | { ok: true; dados: DadosPreAgendamento }
  | { ok: false; robo: true }
  | { ok: false; robo: false; erros: Partial<Record<CampoPreAgendamento, string>> } {
  // Armadilha para robôs: campo escondido que só um robô preenche.
  if (limpar(form.get('website'))) return { ok: false, robo: true }

  const erros: Partial<Record<CampoPreAgendamento, string>> = {}

  // As três respostas ao Assistente.
  const area = opcoes.areas.find((a) => a.id === inteiro(limpar(form.get('area'))))
  if (!area) erros.area = t.agendamento.erroArea
  const emNomeDe = EM_NOME_DE.find((o) => o.value === limpar(form.get('emNomeDe')))?.value
  if (!emNomeDe) erros.emNomeDe = t.agendamento.erroEmNomeDe
  const local = opcoes.atendimento.find((o) => o.valor === limpar(form.get('atendimento')))
  const modalidade: Modalidade | null = local ? (local.escritorio == null ? 'video' : 'presencial') : null
  if (!modalidade) erros.atendimento = t.agendamento.erroAtendimento

  // Preferências (opcionais).
  const advogadoTexto = limpar(form.get('advogado'))
  const advogado = advogadoTexto ? inteiro(advogadoTexto) : null
  if (advogadoTexto && (advogado == null || (area && !area.advogados.includes(advogado)))) {
    erros.advogado = t.agendamento.erroAdvogado
  }
  const dataPreferida = limpar(form.get('dataPreferida')) || null
  if (dataPreferida) {
    const hoje = hojeEmLisboa(new Date(agora))
    if (!DIA.test(dataPreferida) || Number.isNaN(Date.parse(`${dataPreferida}T12:00:00Z`))) erros.dataPreferida = t.agendamento.erroData
    else if (dataPreferida <= hoje) erros.dataPreferida = t.agendamento.erroDataAmanha
    else if (dataPreferida > somarDias(hoje, 365)) erros.dataPreferida = t.agendamento.erroData12Meses
  }
  const periodo = PERIODOS.find((o) => o.value === (limpar(form.get('periodo')) || 'indiferente'))?.value
  if (!periodo) erros.periodo = t.agendamento.erroPeriodo

  // Dados de contacto.
  const nome = umaLinha(form.get('nome'))
  if (nome.split(' ').filter((p) => p.length > 0).length < 2) erros.nome = t.agendamento.erroNomeApelido
  else if (nome.length > 120) erros.nome = t.formulario.erroNomeLongo
  const email = limpar(form.get('email')).toLowerCase()
  if (!email) erros.email = t.formulario.erroEmail
  else if (email.length > 200 || !EMAIL.test(email)) erros.email = t.formulario.erroEmailInvalido
  const telefoneTexto = limpar(form.get('telefone'))
  const telefone = normalizarTelefone(telefoneTexto)
  if (!telefoneTexto) erros.telefone = t.agendamento.erroTelefone
  else if (!telefone) erros.telefone = t.agendamento.erroTelefoneFormato
  const nif = limpar(form.get('nif')).replace(/\s/g, '') || null
  if (nif && !/^\d{9}$/.test(nif)) erros.nif = t.agendamento.erroNif
  const empresa = emNomeDe === 'empresa' ? umaLinha(form.get('empresa')) || null : null
  if (empresa && empresa.length > 200) erros.empresa = t.agendamento.erroEmpresa
  const assunto = limpar(form.get('assunto')) || null
  if (assunto && assunto.length > 500) erros.assunto = t.agendamento.erroDescricao
  const contraparte = umaLinha(form.get('contraparte')) || null
  if (contraparte && contraparte.length > 200) erros.contraparte = t.agendamento.erroContraparte
  if (limpar(form.get('consentimento')) !== 'sim') erros.consentimento = t.agendamento.erroConsentimento

  if (Object.keys(erros).length || !area || !emNomeDe || !modalidade || !periodo || !telefone) return { ok: false, robo: false, erros }
  // Tudo preenchido em menos de 3 s desde que a página abriu: é um robô.
  const aberto = Number(limpar(form.get('t')))
  if (aberto > 0 && agora - aberto < SEGUNDOS_MINIMOS * 1000) return { ok: false, robo: true }

  return {
    ok: true,
    dados: { area: area.id, emNomeDe, modalidade, escritorio: local?.escritorio ?? null, advogado, dataPreferida, periodo, nome, email, telefone, nif, empresa, assunto, contraparte },
  }
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)
const rotulo = (lista: readonly { label: string; value: string }[], v: string) => lista.find((o) => o.value === v)?.label ?? v

/**
 * Aviso ao escritório. Só leva o número do pedido, onde prefere ser atendido e o período
 * preferido, mais a ligação ao back-office: nem o nome, nem a área, nem o
 * tema seguem por email (RGPD e sigilo). Tudo o resto vê-se no back-office.
 */
export function emailPreAgendamento(d: { id: number | string; atendimento: string; periodo: string; dataPreferida: string | null }, ligacao: string) {
  const preferencia = [d.dataPreferida ? d.dataPreferida.split('-').reverse().join('/') : null, d.periodo !== 'indiferente' ? rotulo(PERIODOS, d.periodo).toLowerCase() : null]
    .filter(Boolean)
    .join(', ')
  const linhas = [
    `Pedido n.º ${d.id}`,
    `Prefere ser atendido: ${d.atendimento}`,
    `Preferência de data: ${preferencia || 'sem preferência'}`,
  ]
  return {
    subject: `[Site] Pré-agendamento n.º ${d.id}`,
    text:
      `Chegou um pré-agendamento pelo site.\n\n${linhas.join('\n')}\n\nVeja os dados e as respostas ao Assistente no back-office:\n${ligacao}\n\n—\n` +
      'Por sigilo, os dados do cliente e do assunto não seguem por email. «Responder» escreve para o email que a pessoa deixou.',
    html:
      `<p>Chegou um pré-agendamento pelo site.</p><p>${linhas.map(esc).join('<br>')}</p>` +
      `<p><a href="${esc(ligacao)}">Ver os dados e as respostas ao Assistente no back-office</a></p>` +
      '<p style="color:#666;font-size:12px">Por sigilo, os dados do cliente e do assunto não seguem por email. «Responder» escreve para o email que a pessoa deixou.</p>',
  }
}
