/**
 * Verificação de permissões contra o servidor em execução (só desenvolvimento).
 * Fala diretamente com a API REST, como faria alguém que contornasse o painel.
 *
 * Requer: pnpm dev a correr, seed feito com AUTH_ALLOW_LOCAL_LOGIN=true.
 * Uso: pnpm verificar
 */
import { signSession } from '../src/auth/session'

const BASE = process.env.NEXT_PUBLIC_SERVER_URL ?? 'http://localhost:3300'
const PASSWORD = process.env.SEED_DEV_PASSWORD ?? ''

/** PDF válido de uma página em branco (o Payload valida o conteúdo dos PDF). */
function minimalPDF(): string {
  const objs = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 200 200] >>',
  ]
  let out = '%PDF-1.4\n'
  const offsets: number[] = []
  objs.forEach((o, i) => {
    offsets.push(out.length)
    out += `${i + 1} 0 obj\n${o}\nendobj\n`
  })
  const xref = out.length
  out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`
  out += offsets.map((n) => `${String(n).padStart(10, '0')} 00000 n \n`).join('')
  out += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`
  return out
}

let falhas = 0
function check(nome: string, ok: boolean, detalhe = '') {
  if (!ok) falhas++
  console.log(`${ok ? 'OK  ' : 'FALHA'}  ${nome}${detalhe ? `  (${detalhe})` : ''}`)
}

async function login(email: string): Promise<string> {
  const r = await fetch(`${BASE}/api/users/login`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email, password: PASSWORD }),
  })
  const j = (await r.json()) as { token?: string }
  if (!j.token) throw new Error(`login falhou para ${email}: ${r.status}`)
  return `JWT ${j.token}`
}

async function api(auth: string | null, method: string, path: string, body?: unknown, cookie?: string) {
  const headers: Record<string, string> = { 'content-type': 'application/json' }
  if (auth) headers.authorization = auth
  if (cookie) headers.cookie = cookie
  const r = await fetch(`${BASE}/api${path}`, { method, headers, body: body ? JSON.stringify(body) : undefined })
  const j = await r.json().catch(() => ({}))
  return { status: r.status, json: j as Record<string, any> } // eslint-disable-line @typescript-eslint/no-explicit-any
}

async function main() {
  const admin = await login('admin.teste@exemplo.local')
  const socio = await login('socio.teste@exemplo.local')
  const advogado = await login('advogado.teste@exemplo.local')
  const assistente = await login('assistente.teste@exemplo.local')

  console.log('\nAdministrador da plataforma (por defeito, nada atribuído)')
  const ids: Record<string, number> = {}
  for (const [nome, auth] of [['socio', socio], ['advogado', advogado], ['assistente', assistente]] as const) {
    ids[nome] = ((await api(auth, 'GET', '/users/me')).json.user as { id: number }).id
  }
  await api(admin, 'PATCH', `/users/${ids.socio}`, { acessoBackoffice: false, modulos: [] })
  let r = await api(socio, 'GET', '/advogados?limit=1&draft=true')
  const semAcesso = await api(socio, 'PATCH', `/advogados/${r.json.docs?.[0]?.id ?? 1}?draft=true`, { cargo: 'x' })
  check('sócio sem acesso ao back-office não altera a Equipa', semAcesso.status === 403, String(semAcesso.status))
  r = await api(socio, 'PATCH', `/users/${ids.socio}`, { acessoBackoffice: true, modulos: ['tema'], semLimiteMenus: true })
  const eu = (await api(socio, 'GET', '/users/me')).json.user
  check('ninguém atribui acessos a si próprio', eu.acessoBackoffice === false && (eu.modulos ?? []).length === 0 && eu.semLimiteMenus !== true)
  r = await api(socio, 'GET', '/globals/plataforma')
  check('Plano e funcionalidades só para o Administrador', r.status === 403, String(r.status))

  // Para as verificações seguintes: plano Personalizado e tudo atribuído aos perfis de teste.
  r = await api(admin, 'POST', '/globals/plataforma', { plano: 'personalizado' })
  check('Administrador muda o plano', r.status === 200, String(r.status))
  const todos = Object.keys(r.json.result?.modulos ?? {})
  for (const id of Object.values(ids)) await api(admin, 'PATCH', `/users/${id}`, { acessoBackoffice: true, modulos: todos })

  r = await api(socio, 'GET', '/users?limit=100&depth=0')
  check('sócio não vê contas de Administrador', !(r.json.docs ?? []).some((u: { perfil?: string }) => u.perfil === 'admin'))
  r = await api(socio, 'PATCH', `/users/${ids.advogado}`, { perfil: 'admin' })
  check('sócio não promove ninguém a Administrador', r.status === 403, String(r.status))

  const ligadas = Object.fromEntries(todos.map((k) => [k, true]))
  r = await api(admin, 'POST', '/globals/plataforma', { modulos: { ...ligadas, tema: false } })
  const desligada = await api(socio, 'POST', '/globals/tema', {})
  check('funcionalidade desligada no plano fica bloqueada, mesmo atribuída', desligada.status === 403, String(desligada.status))
  await api(admin, 'POST', '/globals/plataforma', { modulos: ligadas })

  const equipa = (await api(socio, 'GET', '/advogados?limit=10&depth=0')).json.docs as { id: number; slug: string }[]
  const laura = equipa.find((d) => d.slug === 'rui-costa')!
  const miguel = equipa.find((d) => d.slug === 'ana-ferreira')!

  console.log('\nFluxo de aprovação')
  r = await api(advogado, 'PATCH', `/advogados/${laura.id}?draft=true`, { cargo: 'Rascunho de teste' })
  check('advogado grava rascunho do próprio perfil', r.status === 200, String(r.status))
  r = await api(advogado, 'PATCH', `/advogados/${laura.id}`, { cargo: 'Publicação indevida' })
  check('advogado não publica o próprio perfil', r.status === 403, String(r.status))
  r = await api(advogado, 'PATCH', `/advogados/${laura.id}?draft=true`, { cargo: 'x', _status: 'published' })
  check('advogado não publica com draft=true e _status published', r.status === 403, String(r.status))
  r = await api(advogado, 'PATCH', `/advogados/${miguel.id}?draft=true`, { cargo: 'Edição indevida' })
  check('advogado não edita o perfil de outro', r.status === 403 || r.status === 404, String(r.status))
  r = await api(assistente, 'PATCH', `/advogados/${miguel.id}?draft=true`, { cargo: 'Proposta da assistente' })
  check('assistente propõe alteração (rascunho) a outro perfil', r.status === 200, String(r.status))
  r = await api(assistente, 'PATCH', `/advogados/${miguel.id}`, { cargo: 'x' })
  check('assistente não publica', r.status === 403, String(r.status))
  const publico = await api(null, 'GET', `/advogados/${laura.id}?depth=0`)
  check('público continua a ver a versão publicada', publico.json.cargo !== 'Rascunho de teste', String(publico.json.cargo))
  r = await api(socio, 'PATCH', `/advogados/${laura.id}`, { cargo: null, _status: 'published' })
  check('sócio publica', r.status === 200, String(r.status))

  console.log('\nDefinições globais (só sócio)')
  r = await api(assistente, 'POST', '/globals/marca', { nome: 'Alterado' })
  check('assistente não altera a marca', r.status === 403, String(r.status))
  r = await api(advogado, 'POST', '/globals/tema', { claro: { botao: '#ff0000' } })
  check('advogado não altera o tema', r.status === 403, String(r.status))
  r = await api(socio, 'POST', '/globals/tema', {
    claro: { fundo: '#f8f9fa', superficie: '#ffffff', texto: '#162238', textoCorpo: '#4a5568', botao: '#202d4b', textoBotao: '#ffffff', kicker: '#9b7e4b' },
  })
  check('tema recusa contraste insuficiente, mesmo ao sócio', r.status === 400, String(r.status))

  console.log('\nUtilizadores e escalada de privilégios')
  const me = (await api(advogado, 'GET', '/users/me')).json.user as { id: number }
  await api(advogado, 'PATCH', `/users/${me.id}`, { perfil: 'socio', ativo: true })
  const depois = (await api(socio, 'GET', `/users/${me.id}?depth=0`)).json
  check('advogado não se promove a sócio', depois.perfil === 'advogado', String(depois.perfil))
  r = await api(advogado, 'GET', `/users/${me.id}`)
  check('identidade Microsoft não é visível a não sócios', r.json.entraOid === undefined && r.json.sessionVersion === undefined)
  r = await api(assistente, 'POST', '/users', { nome: 'Intruso', email: 'x@exemplo.local', perfil: 'socio', organizacao: 1, password: 'x'.repeat(12) })
  check('assistente não cria utilizadores', r.status === 403, String(r.status))
  r = await api(advogado, 'GET', '/registos-auditoria')
  check('auditoria invisível a não sócios', r.status === 403, String(r.status))
  r = await api(socio, 'GET', '/registos-auditoria?limit=1')
  check('sócio lê a auditoria', r.status === 200 && r.json.totalDocs > 0, `${r.json.totalDocs} registos`)
  r = await api(null, 'GET', '/users')
  check('lista de utilizadores fechada ao público', r.status === 403, String(r.status))

  console.log('\nSessão Microsoft (cookie lfp_session)')
  const socioDoc = (await api(socio, 'GET', '/users/me')).json.user as { id: number; sessionVersion?: number }
  const full = (await api(socio, 'GET', `/users/${socioDoc.id}?depth=0`)).json
  const cookie = `lfp_session=${await signSession({ sub: String(socioDoc.id), sv: full.sessionVersion ?? 0, amr: 'entra' })}`
  r = await api(null, 'GET', '/users/me', undefined, cookie)
  check('cookie de sessão válido autentica', r.json.user?.id === socioDoc.id)
  const forjado = `lfp_session=${await signSession({ sub: String(socioDoc.id), sv: 0, amr: 'entra' }, 'segredo-errado-com-mais-de-32-caracteres!!')}`
  r = await api(null, 'GET', '/users/me', undefined, forjado)
  check('cookie forjado não autentica', !r.json.user)
  await api(socio, 'PATCH', `/users/${socioDoc.id}`, { terminarSessoes: true })
  r = await api(null, 'GET', '/users/me', undefined, cookie)
  check('"terminar sessões" invalida o cookie de imediato', !r.json.user)

  console.log('\nDocumentos privados')
  const form = new FormData()
  form.append('file', new Blob([minimalPDF()], { type: 'application/pdf' }), 'teste.pdf')
  form.append('_payload', JSON.stringify({ titulo: 'Documento da assistente' }))
  const up = await fetch(`${BASE}/api/documentos`, { method: 'POST', headers: { authorization: assistente }, body: form })
  const doc = ((await up.json()) as { doc?: { id: number; filename: string } }).doc
  check('assistente carrega um documento', up.status === 201 && !!doc, String(up.status))
  if (doc) {
    r = await api(advogado, 'GET', `/documentos/${doc.id}`)
    check('advogado não vê documento alheio', r.status === 403 || r.status === 404, String(r.status))
    const f = await fetch(`${BASE}/api/documentos/file/${doc.filename}`, { headers: { authorization: advogado } })
    check('advogado não descarrega o ficheiro', f.status === 403 || f.status === 404, String(f.status))
    const pub = await fetch(`${BASE}/api/documentos/file/${doc.filename}`)
    check('público não descarrega o ficheiro', pub.status === 403 || pub.status === 404, String(pub.status))
    r = await api(socio, 'GET', `/documentos/${doc.id}`)
    check('sócio vê todos os documentos', r.status === 200, String(r.status))
    await api(socio, 'DELETE', `/documentos/${doc.id}`)
  }

  console.log(falhas ? `\n${falhas} verificação(ões) falharam.` : '\nTodas as verificações passaram.')
  process.exit(falhas ? 1 : 0)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
