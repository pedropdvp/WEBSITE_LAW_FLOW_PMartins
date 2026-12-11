/**
 * Envio de email pelo fornecedor definido no back-office (Definições > E-mails >
 * Fornecedor de e-mail). A configuração lê-se no servidor a cada envio, por isso
 * uma alteração no back-office vale logo, sem nova publicação do site.
 *
 * O remetente (From) é sempre a conta autenticada no SMTP: o Gmail e a maioria
 * dos servidores recusam ou reescrevem outro remetente. Quem preenche o
 * formulário do site entra como "Responder a" (Reply-To), nunca como remetente,
 * e não escolhe destinatários: esses vêm só do back-office.
 *
 * Sem servidor no back-office, usa as variáveis SMTP_* do alojamento (se
 * existirem); sem nenhum dos dois, o email fica só no registo do servidor.
 */
import nodemailer from 'nodemailer'
import type { EmailAdapter, SendEmailOptions } from 'payload'

import { decifrar } from './cifra'
import { env } from './env'

export type Seguranca = 'starttls' | 'ssl'

export type ConfigSMTP = {
  servidor: string
  porta: number
  seguranca: Seguranca
  autenticacao: boolean
  utilizador: string
  palavraPasse: string
  remetente: string
  remetenteNome: string
}

/** Os campos do global "emails" que contam para o envio. */
export type EmailsGuardados = {
  fornecedor?: string | null
  smtpServidor?: string | null
  smtpPorta?: number | null
  smtpSeguranca?: string | null
  smtpAutenticacao?: boolean | null
  smtpUtilizador?: string | null
  smtpPalavraPasse?: string | null
  remetente?: string | null
  remetenteNome?: string | null
}

/** Contexto do pedido que deixa ler a palavra-passe cifrada (só no servidor, ao enviar). */
export const CONTEXTO_ENVIO = { smtpEnvio: true } as const

/** Configuração a usar: a do back-office, senão a das variáveis de ambiente, senão nenhuma. */
export function configSMTP(g: EmailsGuardados | null | undefined, segredo = env.payloadSecret, e = env.smtp): ConfigSMTP | null {
  const servidor = g?.smtpServidor?.trim()
  if (g && (g.fornecedor ?? 'smtp') === 'smtp' && servidor) {
    const utilizador = g.smtpUtilizador?.trim() ?? ''
    const seguranca: Seguranca = g.smtpSeguranca === 'ssl' ? 'ssl' : 'starttls'
    return {
      servidor,
      porta: g.smtpPorta || (seguranca === 'ssl' ? 465 : 587),
      seguranca,
      autenticacao: g.smtpAutenticacao !== false,
      utilizador,
      palavraPasse: decifrar(g.smtpPalavraPasse, segredo) ?? '',
      remetente: g.remetente?.trim() || utilizador,
      remetenteNome: g.remetenteNome?.trim() || 'Site Escritório Exemplo',
    }
  }
  if (!e.host) return null
  return {
    servidor: e.host,
    porta: e.port,
    seguranca: e.port === 465 ? 'ssl' : 'starttls',
    autenticacao: Boolean(e.user),
    utilizador: e.user,
    palavraPasse: e.pass,
    remetente: e.from || e.user,
    remetenteNome: e.fromName,
  }
}

/** Opções do nodemailer, com prazos curtos para o formulário não ficar à espera. */
export function opcoesTransporte(c: ConfigSMTP) {
  return {
    host: c.servidor,
    port: c.porta,
    // SSL/TLS: cifrado desde o início (porta 465). STARTTLS: obriga a passar a cifrado (porta 587).
    secure: c.seguranca === 'ssl',
    requireTLS: c.seguranca === 'starttls',
    ...(c.autenticacao ? { auth: { user: c.utilizador, pass: c.palavraPasse } } : {}),
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 20_000,
  }
}

/** Remetente fixo (a conta do SMTP), seja qual for o "from" pedido. */
export function mensagemFinal(m: SendEmailOptions, c: ConfigSMTP) {
  return { ...m, from: { name: c.remetenteNome, address: c.remetente } }
}

export const emailPeloBackoffice: EmailAdapter = ({ payload }) => ({
  name: 'smtp-back-office',
  defaultFromAddress: env.smtp.from || 'nao-responder@escritorio-exemplo.pt',
  defaultFromName: env.smtp.fromName,
  sendEmail: async (message) => {
    const g = await payload.findGlobal({ slug: 'emails', overrideAccess: true, context: CONTEXTO_ENVIO })
    const c = configSMTP(g as EmailsGuardados)
    if (!c) {
      payload.logger.info({ to: message.to, subject: message.subject }, 'Email não enviado: sem fornecedor configurado (Definições > E-mails).')
      return null
    }
    if (c.autenticacao && !c.palavraPasse) payload.logger.warn('Email: SMTP com autenticação mas sem palavra-passe legível (Definições > E-mails).')
    const r = await nodemailer.createTransport(opcoesTransporte(c)).sendMail(mensagemFinal(message, c))
    // Prova do envio no registo do servidor: o servidor SMTP aceitou a mensagem. Sem conteúdo nem «Responder a».
    payload.logger.info(
      { messageId: r.messageId, aceites: r.accepted, recusados: r.rejected, resposta: r.response, servidor: c.servidor },
      `Email aceite pelo SMTP: ${String(message.subject ?? '')}`,
    )
    return r
  },
})
