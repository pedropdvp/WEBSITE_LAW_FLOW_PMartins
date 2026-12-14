import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

import { type Redirecionamento, redirecionamentoDe } from './lib/redirecionamentos'
import { LINGUA_BASE, LINGUAS_IMPLEMENTADAS, type LinguaSite, lerCaminho } from './lib/rotas'

/** Cookie onde o Payload guarda o tema do back-office (prefixo por defeito "payload"). */
const COOKIE_TEMA = 'payload-theme'

/** Língua e caminho interno do pedido, para as páginas (lib/lingua.ts). O proxy substitui sempre os valores vindos do navegador. */
export const CABECALHO_LINGUA = 'x-wsb-lingua'
export const CABECALHO_CAMINHO = 'x-wsb-caminho'

/**
 * Modo escuro por defeito no back-office: na primeira visita (sem escolha
 * guardada) grava o tema "dark", no pedido e na resposta, para o painel abrir
 * logo em escuro, sem clarão. Depois, o botão claro/escuro do painel decide.
 */
function temaBackoffice(request: NextRequest) {
  if (request.cookies.has(COOKIE_TEMA)) return NextResponse.next()

  request.cookies.set(COOKIE_TEMA, 'dark')
  const response = NextResponse.next({ request: { headers: request.headers } })
  response.cookies.set({ name: COOKIE_TEMA, value: 'dark', path: '/', maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' })
  return response
}

/**
 * O pedido reescrito (/en/team → /equipa) volta a passar pelo proxy. A marca
 * interna diz que a língua já foi lida e não se lê outra vez (o caminho
 * reescrito já não tem prefixo e daria português). É derivada do
 * PAYLOAD_SECRET: o navegador não a consegue imitar para forçar uma língua.
 */
const CABECALHO_MARCA = 'x-wsb-proxy'
let marca: Promise<string> | null = null
const marcaInterna = () =>
  (marca ??= crypto.subtle
    .digest('SHA-256', new TextEncoder().encode(`wsb-proxy-lingua:${process.env.PAYLOAD_SECRET ?? ''}`))
    .then((b) => Array.from(new Uint8Array(b), (x) => x.toString(16).padStart(2, '0')).join('')))

/** Cookie do modo de pré-visualização do Next.js (/pre-visualizar): a equipa vê as línguas ainda desligadas. */
const COOKIE_PREVIA = '__prerender_bypass'
const VALIDADE_IDIOMAS_MS = 30_000
let idiomas: { quando: number; ligadas: Partial<Record<LinguaSite, boolean>> } | null = null

/**
 * Línguas ligadas em Definições › Idiomas (API pública do Payload), guardadas
 * 30 segundos. Só se consulta em endereços com prefixo de língua; o português
 * não paga este pedido. Se a API falhar, a língua não fica bloqueada (o
 * conteúdo por traduzir mostra o português, sem risco).
 */
async function linguaLigada(request: NextRequest, lingua: LinguaSite): Promise<boolean> {
  if (lingua === LINGUA_BASE) return true
  if (!LINGUAS_IMPLEMENTADAS.includes(lingua)) return false
  if (!idiomas || Date.now() - idiomas.quando > VALIDADE_IDIOMAS_MS) {
    try {
      const r = await fetch(new URL('/api/globals/idiomas?depth=0', request.nextUrl.origin), { headers: { accept: 'application/json' } })
      if (!r.ok) return true
      idiomas = { quando: Date.now(), ligadas: (await r.json()) as Partial<Record<LinguaSite, boolean>> }
    } catch {
      return true
    }
  }
  return Boolean(idiomas.ligadas[lingua])
}

const VALIDADE_REDIRECIONAMENTOS_MS = 30_000
let redirecionamentos: { quando: number; lista: Redirecionamento[] } | null = null

/**
 * A tabela de Definições › Redirecionamentos (API pública), guardada 30 segundos.
 * Se a API falhar ou demorar, a página segue sem redirecionar.
 */
async function lerRedirecionamentos(request: NextRequest): Promise<Redirecionamento[]> {
  if (!redirecionamentos || Date.now() - redirecionamentos.quando > VALIDADE_REDIRECIONAMENTOS_MS) {
    try {
      const url = new URL('/api/redirecionamentos?depth=0&pagination=false', request.nextUrl.origin)
      const r = await fetch(url, { headers: { accept: 'application/json' }, signal: AbortSignal.timeout(1500) })
      if (!r.ok) return redirecionamentos?.lista ?? []
      redirecionamentos = { quando: Date.now(), lista: ((await r.json()) as { docs?: Redirecionamento[] }).docs ?? [] }
    } catch {
      return redirecionamentos?.lista ?? []
    }
  }
  return redirecionamentos.lista
}

/**
 * Site: /en/practice-areas/… mostra a página /areas-de-pratica/… em inglês
 * (lib/rotas.ts). O endereço no navegador não muda. /pt/… redireciona para o
 * endereço sem prefixo.
 */
async function lingua(request: NextRequest) {
  const segredo = await marcaInterna()
  if (request.headers.get(CABECALHO_MARCA) === segredo) return NextResponse.next()
  const antigo = redirecionamentoDe(await lerRedirecionamentos(request), request.nextUrl.pathname)
  if (antigo) {
    const url = new URL(antigo.para, request.nextUrl.origin)
    // Os parâmetros do pedido (campanhas) seguem, se o destino não tiver os seus.
    if (!url.search) url.search = request.nextUrl.search
    return NextResponse.redirect(url, antigo.estado)
  }
  const { lingua, interno, prefixoPT } = lerCaminho(request.nextUrl.pathname)
  if (prefixoPT) {
    const url = request.nextUrl.clone()
    url.pathname = interno
    return NextResponse.redirect(url, 308)
  }
  // Língua desligada: os seus endereços não existem para o público (página 404 do site, em português).
  if (!request.cookies.has(COOKIE_PREVIA) && !(await linguaLigada(request, lingua))) {
    const headers = new Headers(request.headers)
    headers.set(CABECALHO_LINGUA, LINGUA_BASE)
    headers.set(CABECALHO_CAMINHO, '/')
    headers.set(CABECALHO_MARCA, segredo)
    const url = request.nextUrl.clone()
    url.pathname = '/_lingua-indisponivel'
    return NextResponse.rewrite(url, { request: { headers }, status: 404 })
  }
  const headers = new Headers(request.headers)
  headers.set(CABECALHO_LINGUA, lingua)
  headers.set(CABECALHO_CAMINHO, interno)
  headers.set(CABECALHO_MARCA, segredo)
  if (interno === request.nextUrl.pathname) return NextResponse.next({ request: { headers } })
  const url = request.nextUrl.clone()
  url.pathname = interno
  return NextResponse.rewrite(url, { request: { headers } })
}

export async function proxy(request: NextRequest) {
  return request.nextUrl.pathname.startsWith('/admin') ? temaBackoffice(request) : lingua(request)
}

export const config = {
  matcher: [
    '/admin/:path*',
    // Todas as páginas do site; fora: API, autenticação, pré-visualização, ficheiros internos e ficheiros com extensão.
    '/((?!api|admin|auth|pre-visualizar|_next|.*\\.[a-zA-Z0-9]+$).*)',
  ],
}
