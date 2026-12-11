import { describe, expect, it } from 'vitest'

import { cifrar, decifrar, estaCifrado } from './cifra'
import { configSMTP, mensagemFinal, opcoesTransporte } from './email-smtp'

const SEGREDO = 'segredo-de-teste-com-32-caracteres!!'
const semEnv = { host: '', port: 465, user: '', pass: '', from: '', fromName: 'Site Escritório Exemplo' }

describe('Palavra-passe do SMTP cifrada na base de dados', () => {
  it('cifra e decifra com o mesmo segredo; o texto guardado não contém a palavra-passe', () => {
    const c = cifrar('abcd efgh ijkl mnop', SEGREDO)
    expect(estaCifrado(c)).toBe(true)
    expect(c).not.toContain('abcd')
    expect(decifrar(c, SEGREDO)).toBe('abcd efgh ijkl mnop')
  })

  it('cada gravação dá um texto diferente', () => {
    expect(cifrar('x', SEGREDO)).not.toBe(cifrar('x', SEGREDO))
  })

  it('outro segredo, texto alterado ou valor não cifrado: não se lê', () => {
    const c = cifrar('x', SEGREDO)
    expect(decifrar(c, 'outro-segredo')).toBeNull()
    expect(decifrar(`${c.slice(0, -4)}AAAA`, SEGREDO)).toBeNull()
    expect(decifrar('x', SEGREDO)).toBeNull()
    expect(decifrar(null, SEGREDO)).toBeNull()
  })
})

describe('Fornecedor de e-mail: SMTP definido no back-office', () => {
  const gmail = {
    fornecedor: 'smtp',
    smtpServidor: ' smtp.gmail.com ',
    smtpPorta: 587,
    smtpSeguranca: 'starttls',
    smtpAutenticacao: true,
    smtpUtilizador: 'agendamentos@exemplo.pt',
    smtpPalavraPasse: cifrar('abcdefghijklmnop', SEGREDO),
    remetente: '',
    remetenteNome: 'Website Escritório Exemplo – Pedidos de contacto',
  }

  it('usa o back-office, com a palavra-passe decifrada e o utilizador como remetente', () => {
    const c = configSMTP(gmail, SEGREDO, { ...semEnv, host: 'smtp.alojamento.pt' })!
    expect(c).toMatchObject({ servidor: 'smtp.gmail.com', porta: 587, palavraPasse: 'abcdefghijklmnop', remetente: 'agendamentos@exemplo.pt' })
  })

  it('STARTTLS na 587 obriga a cifrar a ligação; SSL/TLS na 465 é cifrado desde o início', () => {
    const t = opcoesTransporte(configSMTP(gmail, SEGREDO, semEnv)!)
    expect(t).toMatchObject({ host: 'smtp.gmail.com', port: 587, secure: false, requireTLS: true, auth: { user: 'agendamentos@exemplo.pt', pass: 'abcdefghijklmnop' } })
    const ssl = opcoesTransporte(configSMTP({ ...gmail, smtpSeguranca: 'ssl', smtpPorta: null }, SEGREDO, semEnv)!)
    expect(ssl).toMatchObject({ port: 465, secure: true, requireTLS: false })
  })

  it('sem autenticação não envia utilizador nem palavra-passe', () => {
    expect(opcoesTransporte(configSMTP({ ...gmail, smtpAutenticacao: false }, SEGREDO, semEnv)!)).not.toHaveProperty('auth')
  })

  it('sem servidor no back-office usa as variáveis SMTP_*; sem nenhum, não há envio', () => {
    expect(configSMTP({ ...gmail, smtpServidor: '' }, SEGREDO, { ...semEnv, host: 'smtp.alojamento.pt', user: 'u@x.pt' })).toMatchObject({ servidor: 'smtp.alojamento.pt', seguranca: 'ssl', remetente: 'u@x.pt' })
    expect(configSMTP({ ...gmail, smtpServidor: '' }, SEGREDO, semEnv)).toBeNull()
    expect(configSMTP(null, SEGREDO, semEnv)).toBeNull()
  })

  it('o remetente é sempre a conta do SMTP; o visitante só entra em «Responder a»', () => {
    const c = configSMTP(gmail, SEGREDO, semEnv)!
    const m = mensagemFinal({ from: 'visitante@exemplo.com', replyTo: 'visitante@exemplo.com', to: 'principal@exemplo.pt', subject: 'x' }, c)
    expect(m.from).toEqual({ name: 'Website Escritório Exemplo – Pedidos de contacto', address: 'agendamentos@exemplo.pt' })
    expect(m.replyTo).toBe('visitante@exemplo.com')
    expect(m.to).toBe('principal@exemplo.pt')
  })
})

describe('Back-office: Definições > E-mails > Fornecedor de e-mail', async () => {
  const { Emails, PALAVRA_PASSE_GUARDADA } = await import('@/globals/Emails')
  type Campo = { name?: string; type: string; fields?: Campo[]; access?: { read?: (a: unknown) => boolean; update?: (a: unknown) => boolean }; hooks?: { afterRead?: ((a: unknown) => unknown)[]; beforeChange?: ((a: unknown) => unknown)[] } }
  const todos = (l: Campo[]): Campo[] => l.flatMap((f) => (f.fields ? todos(f.fields) : [f]))
  const fornecedor = todos((Emails.fields[1] as Campo).fields!)
  const senha = fornecedor.find((f) => f.name === 'smtpPalavraPasse')!
  const pessoa = (perfil: string) => ({ req: { user: { id: 1, collection: 'users', tipo: 'interno', perfil } } })

  it('só SMTP por enquanto, e só o Administrador da plataforma vê e altera', () => {
    expect(fornecedor.map((f) => f.name)).toEqual(['fornecedor', 'smtpServidor', 'smtpPorta', 'smtpSeguranca', 'smtpAutenticacao', 'smtpUtilizador', 'smtpPalavraPasse', 'remetente', 'remetenteNome'])
    for (const f of fornecedor) {
      expect(f.access?.read?.(pessoa('admin'))).toBe(true)
      expect(f.access?.read?.(pessoa('socio'))).toBe(false)
      expect(f.access?.update?.(pessoa('socio'))).toBe(false)
    }
  })

  it('o painel nunca recebe a palavra-passe; só o envio, no servidor, a lê', () => {
    const ler = senha.hooks!.afterRead![0]
    expect(ler({ value: 'wsbenc1:xyz', context: {} })).toBe(PALAVRA_PASSE_GUARDADA)
    expect(ler({ value: null, context: {} })).toBeNull()
    expect(ler({ value: 'wsbenc1:xyz', context: { smtpEnvio: true } })).toBe('wsbenc1:xyz')
  })

  it('gravar: nova é cifrada; a marca ou nada mantém a guardada; vazio apaga', () => {
    const gravar = senha.hooks!.beforeChange![0]
    const doc = { siblingDocWithLocales: { smtpPalavraPasse: 'wsbenc1:antiga' } }
    expect(gravar({ ...doc, value: PALAVRA_PASSE_GUARDADA })).toBe('wsbenc1:antiga')
    expect(gravar({ ...doc, value: undefined })).toBe('wsbenc1:antiga')
    expect(gravar({ ...doc, value: '' })).toBeNull()
    const nova = gravar({ ...doc, value: 'abcdefghijklmnop' }) as string
    expect(estaCifrado(nova) && !nova.includes('abcdefghijklmnop')).toBe(true)
  })
})
