import type { FieldHook, GlobalConfig } from 'payload'

import { adminField, isAdmin, socioOnly, staffOnly } from '@/access/roles'
import { auditGlobalChange } from '@/hooks/audit'
import { cifrar, estaCifrado } from '@/lib/cifra'
import { env } from '@/lib/env'

/** Lista de emails (Cc ou Bcc): uma linha por endereço, até 10. */
const listaEmails = (name: 'cc' | 'bcc', label: string, description: string) => ({
  name,
  label,
  type: 'array' as const,
  maxRows: 10,
  labels: { singular: 'endereço', plural: 'endereços' },
  admin: { description, initCollapsed: false },
  fields: [{ name: 'email', label: 'E-mail', type: 'email' as const, required: true }],
})

/**
 * Valor que o painel recebe no lugar da palavra-passe guardada: o navegador
 * nunca a vê. Voltar a gravar este valor mantém a palavra-passe que lá está.
 */
export const PALAVRA_PASSE_GUARDADA = '⁣guardada⁣'

const esconderPalavraPasse: FieldHook = ({ value, context }) => {
  if (context?.smtpEnvio) return value
  return value ? PALAVRA_PASSE_GUARDADA : null
}

const guardarPalavraPasse: FieldHook = ({ value, siblingDocWithLocales }) => {
  const atual = (siblingDocWithLocales as { smtpPalavraPasse?: string | null } | undefined)?.smtpPalavraPasse ?? null
  // Não enviada (ex.: um Sócio grava os destinatários) ou deixada como estava: mantém-se.
  if (value === undefined || value === PALAVRA_PASSE_GUARDADA) return atual
  if (!value) return null
  // Restaurar uma versão traz o valor já cifrado.
  if (estaCifrado(value)) return value
  return cifrar(String(value), env.payloadSecret)
}

/** Só o Administrador da plataforma vê e altera o fornecedor de e-mail. */
const soAdmin = { read: adminField, update: adminField }

/**
 * E-mails (Definições): para onde seguem os avisos do formulário da página
 * Contactos e dos pré-agendamentos do site, e por onde saem (fornecedor de
 * e-mail). Só a equipa lê os destinatários (não são públicos); o fornecedor só
 * o Administrador. O site lê tudo no servidor, ao enviar (lib/email-smtp.ts).
 */
export const Emails: GlobalConfig = {
  slug: 'emails',
  label: 'E-mails',
  admin: {
    group: 'Definições',
    description: 'Destinatários dos avisos do formulário de Contactos e dos pré-agendamentos do site, e o fornecedor que os envia.',
  },
  versions: { max: 30 },
  access: { read: staffOnly, update: socioOnly },
  hooks: { afterChange: [auditGlobalChange] },
  fields: [
    {
      type: 'group',
      label: 'Definição de e-mails',
      admin: { description: 'Quem recebe os avisos. Quem preenche o formulário do site não escolhe destinatários.' },
      fields: [
        {
          name: 'emailPrincipal',
          label: 'E-mail principal',
          type: 'email',
          admin: { description: 'Recebe os avisos de Contactos e dos pré-agendamentos (campo «Para»). Vazio: usa o email geral de Rodapé e contactos.' },
        },
        listaEmails('cc', 'Com cópia (Cc)', 'Recebem uma cópia; todos os destinatários veem estes endereços.'),
        listaEmails('bcc', 'Com cópia oculta (Bcc)', 'Recebem uma cópia sem que os outros destinatários o saibam.'),
      ],
    },
    {
      type: 'group',
      label: 'Fornecedor de e-mail',
      admin: {
        description: 'Servidor que envia os avisos. O e-mail de quem preenche o formulário segue em «Responder a», para a resposta lhe chegar diretamente.',
        condition: (_data, _siblingData, { user }) => isAdmin(user),
      },
      fields: [
        {
          name: 'fornecedor',
          label: 'Fornecedor',
          type: 'select',
          defaultValue: 'smtp',
          options: [{ label: 'SMTP', value: 'smtp' }],
          access: soAdmin,
        },
        {
          type: 'row',
          fields: [
            {
              name: 'smtpServidor',
              label: 'Servidor SMTP',
              type: 'text',
              access: soAdmin,
              admin: { width: '50%', placeholder: 'Escreva, ex.: smtp.gmail.com', description: 'Vazio: os emails não são enviados (ficam só no registo do servidor).' },
            },
            {
              name: 'smtpPorta',
              label: 'Porta',
              type: 'number',
              min: 1,
              max: 65535,
              defaultValue: 587,
              access: soAdmin,
              admin: { width: '20%', description: '587 com STARTTLS; 465 com SSL/TLS.' },
            },
            {
              name: 'smtpSeguranca',
              label: 'Segurança',
              type: 'select',
              defaultValue: 'starttls',
              options: [
                { label: 'STARTTLS (porta 587)', value: 'starttls' },
                { label: 'SSL/TLS (porta 465)', value: 'ssl' },
              ],
              access: soAdmin,
              admin: { width: '30%' },
            },
          ],
        },
        {
          name: 'smtpAutenticacao',
          label: 'O servidor pede autenticação',
          type: 'checkbox',
          defaultValue: true,
          access: soAdmin,
        },
        {
          type: 'row',
          fields: [
            {
              name: 'smtpUtilizador',
              label: 'Utilizador',
              type: 'text',
              access: soAdmin,
              admin: { width: '50%', placeholder: 'Escreva, ex.: agendamentos@exemplo.pt', condition: (_d, s) => s?.smtpAutenticacao !== false },
            },
            {
              name: 'smtpPalavraPasse',
              label: 'Palavra-passe',
              type: 'text',
              access: soAdmin,
              hooks: { afterRead: [esconderPalavraPasse], beforeChange: [guardarPalavraPasse] },
              admin: {
                width: '50%',
                condition: (_d, s) => s?.smtpAutenticacao !== false,
                description: 'Guardada cifrada; não volta a ser mostrada. No Gmail, use uma palavra-passe de aplicação (16 letras), não a da conta.',
                components: { Field: '@/components/admin/CampoPalavraPasse#CampoPalavraPasse' },
              },
            },
          ],
        },
        {
          type: 'row',
          fields: [
            {
              name: 'remetente',
              label: 'Remetente (From)',
              type: 'email',
              access: soAdmin,
              admin: { width: '50%', description: 'Vazio: o utilizador. No Gmail tem de ser a própria conta.' },
            },
            {
              name: 'remetenteNome',
              label: 'Nome do remetente',
              type: 'text',
              maxLength: 80,
              access: soAdmin,
              admin: { width: '50%', placeholder: 'Escreva, ex.: Website Escritório Exemplo' },
            },
          ],
        },
      ],
    },
  ],
}
