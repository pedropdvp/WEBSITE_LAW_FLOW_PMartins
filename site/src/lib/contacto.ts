/**
 * Formulário de contacto: validação dos campos (servidor) e texto do email.
 * Sem dependências do Payload, para se poder testar à parte.
 */
import { type Textos, textosPT } from '@/i18n/site/pt'

export type CampoContacto = 'nome' | 'email' | 'assunto' | 'mensagem' | 'consentimento'

export type DadosContacto = { nome: string; email: string; assunto: string; mensagem: string; extras?: { titulo: string; valor: string }[] }

export type EstadoContacto =
  | { estado: 'inicio' }
  | { estado: 'ok'; mensagem: string }
  | { estado: 'erro'; mensagem: string; erros?: Partial<Record<CampoContacto, string>> }

const EMAIL = /^[^\s@<>()[\],;:"]+@[^\s@<>()[\],;:"]+\.[^\s@<>()[\],;:"]{2,}$/

/** Mínimo de segundos entre abrir a página e enviar: abaixo disso é quase sempre um robô. */
export const SEGUNDOS_MINIMOS = 3

const limpar = (v: FormDataEntryValue | null) => (typeof v === 'string' ? v.trim() : '')

export function validarContacto(
  form: FormData,
  agora = Date.now(),
  /** Mensagens na língua do pedido (por omissão, português). */
  m: Textos['formulario'] = textosPT.formulario,
):
  | { ok: true; dados: DadosContacto }
  | { ok: false; robo: true }
  | { ok: false; robo: false; erros: Partial<Record<CampoContacto, string>> } {
  // Armadilha para robôs: campo escondido que só um robô preenche.
  if (limpar(form.get('website'))) return { ok: false, robo: true }

  const dados: DadosContacto = {
    nome: limpar(form.get('nome')).replace(/\s+/g, ' '),
    email: limpar(form.get('email')).toLowerCase(),
    assunto: limpar(form.get('assunto')).replace(/\s+/g, ' '),
    mensagem: limpar(form.get('mensagem')),
  }
  const erros: Partial<Record<CampoContacto, string>> = {}
  if (dados.nome.length < 2) erros.nome = m.erroNome
  else if (dados.nome.length > 120) erros.nome = m.erroNomeLongo
  if (!dados.email) erros.email = m.erroEmail
  else if (dados.email.length > 200 || !EMAIL.test(dados.email)) erros.email = m.erroEmailInvalido
  if (dados.assunto.length < 2) erros.assunto = m.erroAssunto
  else if (dados.assunto.length > 150) erros.assunto = m.erroAssuntoLongo
  if (dados.mensagem.length < 10) erros.mensagem = m.erroMensagem
  else if (dados.mensagem.length > 5000) erros.mensagem = m.erroMensagemLonga
  if (limpar(form.get('consentimento')) !== 'sim') erros.consentimento = m.erroConsentimento

  if (Object.keys(erros).length) return { ok: false, robo: false, erros }
  // Tudo preenchido em menos de 3 s desde que a página abriu: é um robô. Sem
  // JavaScript não há hora de abertura e o envio segue (não se perde a mensagem).
  const aberto = Number(limpar(form.get('t')))
  if (aberto > 0 && agora - aberto < SEGUNDOS_MINIMOS * 1000) return { ok: false, robo: true }
  return { ok: true, dados }
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

/** Assunto e corpo do email (texto e HTML), com o remetente como "Responder a". */
export function emailContacto(d: DadosContacto, quando = new Date()) {
  const data = quando.toLocaleString('pt-PT', { timeZone: 'Europe/Lisbon', dateStyle: 'short', timeStyle: 'short' })
  const extras = (d.extras ?? []).filter((x) => x.titulo && x.valor)
  const linhas = [`Nome: ${d.nome}`, `Email: ${d.email}`, `Assunto: ${d.assunto}`, ...extras.map((x) => `${x.titulo}: ${x.valor}`), `Enviado em: ${data}`, '', d.mensagem]
  return {
    subject: `[Site] Pedido de contacto – ${d.assunto}`.slice(0, 200),
    text: `${linhas.join('\n')}\n\n—\nMensagem enviada pelo formulário de contacto do site. Responda a este email para responder a ${d.nome}.`,
    html:
      `<p><strong>Nome:</strong> ${esc(d.nome)}<br><strong>Email:</strong> ${esc(d.email)}<br>` +
      `<strong>Assunto:</strong> ${esc(d.assunto)}${extras.map((x) => `<br><strong>${esc(x.titulo)}:</strong> ${esc(x.valor)}`).join('')}<br><strong>Enviado em:</strong> ${esc(data)}</p>` +
      `<p style="white-space:pre-wrap">${esc(d.mensagem)}</p>` +
      `<p style="color:#666;font-size:12px">Mensagem enviada pelo formulário de contacto do site. Responda a este email para responder a ${esc(d.nome)}.</p>`,
  }
}

/**
 * Aviso ao escritório quando o pedido já está no LawFlow (Site → CRM, fase 5): sem o nome,
 * o assunto nem a mensagem — o conteúdo fica só no LawFlow (sigilo profissional, RGPD).
 */
export function avisoContactoLawflow(lawflowURL: string) {
  const onde = lawflowURL ? `${lawflowURL}/potenciais-clientes` : 'o LawFlow, em Potenciais Clientes'
  return {
    subject: '[Site] Novo pedido de contacto no LawFlow',
    text: `Chegou um pedido de contacto pelo formulário do site.

Veja-o no LawFlow, em Potenciais Clientes: ${onde}

—
Por sigilo, este email não leva o conteúdo do pedido.`,
    html:
      '<p>Chegou um pedido de contacto pelo formulário do site.</p>' +
      `<p>Veja-o no LawFlow, em Potenciais Clientes: ${esc(onde)}</p>` +
      '<p style="color:#666;font-size:12px">Por sigilo, este email não leva o conteúdo do pedido.</p>',
  }
}
