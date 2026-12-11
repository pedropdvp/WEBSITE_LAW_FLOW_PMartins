import { describe, expect, it } from 'vitest'

import { Emails } from '@/globals/Emails'
import { PaginaContactos } from '@/globals/PaginaContactos'

import { emailContacto, validarContacto } from './contacto'

const agora = 1_800_000_000_000
const form = (campos: Record<string, string>) => {
  const f = new FormData()
  for (const [k, v] of Object.entries(campos)) f.set(k, v)
  return f
}
const bom = {
  t: String(agora - 60_000),
  nome: '  Ana   Silva ',
  email: 'Ana.Silva@Exemplo.pt',
  assunto: 'Pedido de informação',
  mensagem: 'Gostaria de saber mais sobre autorizações de residência.',
  consentimento: 'sim',
}

describe('Formulário de contacto', () => {
  it('aceita uma mensagem completa e normaliza nome e email', () => {
    const v = validarContacto(form(bom), agora)
    expect(v).toEqual({ ok: true, dados: { nome: 'Ana Silva', email: 'ana.silva@exemplo.pt', assunto: 'Pedido de informação', mensagem: bom.mensagem } })
  })

  it('assinala cada campo em falta e o consentimento RGPD', () => {
    const v = validarContacto(form({ t: bom.t }), agora)
    expect(v.ok).toBe(false)
    if (!v.ok && !v.robo) expect(Object.keys(v.erros).sort()).toEqual(['assunto', 'consentimento', 'email', 'mensagem', 'nome'])
  })

  it('recusa emails inválidos', () => {
    for (const email of ['ana', 'ana@exemplo', 'ana@@exemplo.pt', 'a b@exemplo.pt']) {
      const v = validarContacto(form({ ...bom, email }), agora)
      expect(!v.ok && !v.robo && v.erros.email).toBeTruthy()
    }
  })

  it('trata como robô o campo-armadilha preenchido ou o envio em menos de 3 s', () => {
    expect(validarContacto(form({ ...bom, website: 'http://spam' }), agora)).toEqual({ ok: false, robo: true })
    expect(validarContacto(form({ ...bom, t: String(agora - 1000) }), agora)).toEqual({ ok: false, robo: true })
  })

  it('sem JavaScript (sem hora de abertura) a mensagem segue', () => {
    expect(validarContacto(form({ ...bom, t: '' }), agora).ok).toBe(true)
  })

  it('o email escapa o HTML do que o visitante escreveu', () => {
    const e = emailContacto({ nome: '<b>x</b>', email: 'a@b.pt', assunto: 'Olá', mensagem: '<script>alert(1)</script>' })
    expect(e.html).not.toContain('<script>')
    expect(e.html).toContain('&lt;script&gt;')
    expect(e.subject).toBe('[Site] Pedido de contacto – Olá')
  })

  it('back-office: Definições > E-mails tem o principal, Cc e Bcc, e só a equipa os lê', () => {
    expect(Emails.admin?.group).toBe('Definições')
    expect(Emails.label).toBe('E-mails')
    // Dois retângulos: «Definição de e-mails» antes de «Fornecedor de e-mail».
    const caixas = Emails.fields.map((f) => ('label' in f ? f.label : ''))
    expect(caixas).toEqual(['Definição de e-mails', 'Fornecedor de e-mail'])
    const nomes = (Emails.fields[0] as { fields: { name?: string }[] }).fields.map((f) => f.name)
    expect(nomes).toEqual(['emailPrincipal', 'cc', 'bcc'])
    for (const global of [Emails, PaginaContactos]) {
      const ler = global.access?.read as (a: { req: { user: unknown } }) => boolean
      expect(ler({ req: { user: null } })).toBe(false)
    }
    // Os destinatários já não ficam na Página Contactos (Menus).
    // Os campos estão em retângulos (grupos sem nome, só visuais).
    const contactos = PaginaContactos.fields.flatMap((f) => (f.type === 'group' && !('name' in f && f.name) ? f.fields : [f])).map((f) => ('name' in f ? f.name : ''))
    expect(contactos).not.toEqual(expect.arrayContaining(['emailDestino']))
    expect(contactos).toContain('formularioVisivel')
  })
})
