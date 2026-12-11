/**
 * Tradução automática e revisão, do lado do servidor: que fichas se traduzem,
 * o estado de cada uma por língua, a tradução de uma ficha e o resumo para
 * Definições › Traduções. As regras estão em lib/revisao-traducao.ts.
 *
 * Nas leituras e gravações noutra língua nunca se passa o `req` com outro
 * `locale` (o Payload mudava req.locale para o resto do pedido): lê-se sem req.
 */
import type { Field, Payload, PayloadRequest, SanitizedConfig } from 'payload'

import { type CampoInfo, estadoTraducao, temConteudo } from './estado-traducao'
import {
  type Alvo,
  alvoDeColecao,
  alvoDeGlobal,
  type EstadoRevisao,
  type LinguaRevisao,
  lerAlvo,
} from './revisao-traducao'
import { aplicarTraducoes, copiarDoPortugues, dadosParaGravar, recolherTraducoes } from './traducao-automatica'
import { ErroTradutor, tradutorAtivo } from './tradutor'

export const TRADUCOES_SLUG = 'traducoes'
export const TEXTOS_SITE_SLUG = 'textos-site'

type Obj = Record<string, unknown>
type Registo = { id: number | string; alvo: string; lingua: LinguaRevisao; estado: EstadoRevisao; titulo?: string | null }

/* ---------- Que fichas se traduzem ---------- */

const temPainel = (campos: Field[]) => campos.some((f) => 'name' in f && f.name === 'estadoTraducao')
const rotuloDe = (l: unknown, alt: string) => (typeof l === 'string' ? l : (l as Record<string, string> | undefined)?.pt ?? alt)

export type ConfigAlvo = { campos: CampoInfo[]; rascunhos: boolean; rotulo: string; titulo?: string }

export function configDoAlvo(config: SanitizedConfig, alvo: Alvo): ConfigAlvo | null {
  if (alvo.tipo === 'colecao') {
    const c = config.collections.find((x) => x.slug === alvo.slug)
    if (!c || !temPainel(c.fields)) return null
    return {
      campos: c.fields as unknown as CampoInfo[],
      rascunhos: typeof c.versions === 'object' && Boolean(c.versions?.drafts),
      rotulo: rotuloDe(c.labels?.plural, c.slug),
      titulo: c.admin?.useAsTitle,
    }
  }
  const g = config.globals.find((x) => x.slug === alvo.slug)
  if (!g || (!temPainel(g.fields) && g.slug !== TEXTOS_SITE_SLUG)) return null
  return { campos: g.fields as unknown as CampoInfo[], rascunhos: typeof g.versions === 'object' && Boolean(g.versions?.drafts), rotulo: rotuloDe(g.label, g.slug) }
}

/* ---------- Estado por língua ---------- */

export async function lerRegisto(payload: Payload, alvo: string, lingua: LinguaRevisao): Promise<Registo | null> {
  const { docs } = await payload.find({
    collection: TRADUCOES_SLUG,
    where: { and: [{ alvo: { equals: alvo } }, { lingua: { equals: lingua } }] },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  return (docs[0] as unknown as Registo) ?? null
}

type Quem = 'traduzido' | 'revisto' | 'aprovado'

export async function gravarEstado(
  payload: Payload,
  a: { alvo: string; lingua: LinguaRevisao; estado: EstadoRevisao; quem: Quem; utilizador?: number | string | null; titulo?: string; caracteres?: number },
) {
  const agora = new Date().toISOString()
  const data: Obj = {
    alvo: a.alvo,
    lingua: a.lingua,
    estado: a.estado,
    [`${a.quem}Por`]: a.utilizador ?? null,
    [`${a.quem}Em`]: agora,
    ...(a.titulo ? { titulo: a.titulo } : {}),
    ...(a.caracteres != null ? { caracteres: a.caracteres } : {}),
  }
  const atual = await lerRegisto(payload, a.alvo, a.lingua)
  if (atual) await payload.update({ collection: TRADUCOES_SLUG, id: atual.id, data: data as never, overrideAccess: true, context: { revisaoTraducao: true } })
  else await payload.create({ collection: TRADUCOES_SLUG, data: data as never, overrideAccess: true, context: { revisaoTraducao: true } })
  limparCachePorAprovar()
}

/* ---------- Fichas por aprovar (o site mostra-as em português) ---------- */

const VALIDADE_MS = 10_000
const cache = new Map<LinguaRevisao, { quando: number; alvos: Set<string> }>()

export function limparCachePorAprovar() {
  cache.clear()
}

export async function alvosPorAprovar(payload: Payload, lingua: LinguaRevisao): Promise<Set<string>> {
  const c = cache.get(lingua)
  if (c && Date.now() - c.quando < VALIDADE_MS) return c.alvos
  const { docs } = await payload.find({
    collection: TRADUCOES_SLUG,
    where: { and: [{ lingua: { equals: lingua } }, { estado: { in: ['automatica', 'revista'] } }] },
    limit: 2000,
    depth: 0,
    pagination: false,
    overrideAccess: true,
  })
  const alvos = new Set((docs as unknown as Registo[]).map((d) => d.alvo))
  cache.set(lingua, { quando: Date.now(), alvos })
  return alvos
}

/* ---------- Leitura de uma ficha numa língua, sem recurso ao PT ---------- */

export async function lerNaLingua(payload: Payload, alvo: Alvo, cfg: ConfigAlvo, locale: string): Promise<Obj | null> {
  const comum = { locale: locale as 'pt', fallbackLocale: false as const, depth: 0, overrideAccess: true }
  if (alvo.tipo === 'colecao') {
    return (await payload.findByID({ collection: alvo.slug as 'paginas', id: alvo.id, draft: cfg.rascunhos, ...comum }).catch(() => null)) as Obj | null
  }
  return (await payload.findGlobal({ slug: alvo.slug as 'inicio', draft: cfg.rascunhos, ...comum }).catch(() => null)) as Obj | null
}

function tituloDe(doc: Obj | null, cfg: ConfigAlvo): string {
  if (!doc) return cfg.rotulo
  const v = cfg.titulo ? doc[cfg.titulo] : undefined
  return typeof v === 'string' && v.trim() ? v : cfg.rotulo
}

/* ---------- Tradução automática de uma ficha ---------- */

export class ErroTraducao extends Error {
  constructor(
    mensagem: string,
    readonly estado = 400,
  ) {
    super(mensagem)
  }
}

export async function traduzirAlvo(req: PayloadRequest, valorAlvo: string, lingua: LinguaRevisao) {
  const { payload } = req
  const alvo = lerAlvo(valorAlvo)
  const cfg = alvo && configDoAlvo(payload.config, alvo)
  if (!alvo || !cfg) throw new ErroTraducao('Ficha desconhecida.', 404)
  const tradutor = tradutorAtivo()
  if (!tradutor) throw new ErroTraducao('A tradução automática ainda não está configurada (falta a chave DEEPL_API_KEY).', 503)

  const [pt, destino] = await Promise.all([lerNaLingua(payload, alvo, cfg, 'pt'), lerNaLingua(payload, alvo, cfg, lingua)])
  if (!pt || !destino) throw new ErroTraducao('Ficha não encontrada.', 404)
  const titulo = tituloDe(pt, cfg)

  // Ficha já traduzida antes: os textos iguais ao português foram mantidos assim (nome próprio, a mesma palavra).
  const registo = await lerRegisto(payload, valorAlvo, lingua)
  const { pedidos, tocados, caracteres } = recolherTraducoes(cfg.campos, pt, destino, { iguaisMantidos: Boolean(registo) })
  if (pedidos.length === 0) return { titulo, textos: 0, caracteres: 0 }

  let traduzidos: string[]
  try {
    traduzidos = await tradutor.traduzir(
      pedidos.map((p) => p.texto),
      lingua,
    )
  } catch (e) {
    if (e instanceof ErroTradutor) throw new ErroTraducao(e.message, e.estado)
    throw new ErroTraducao('Não foi possível falar com o tradutor. Tente outra vez.', 502)
  }
  const antes = structuredClone(destino)
  aplicarTraducoes(pedidos, traduzidos)

  // Grava com as permissões de quem pediu (um Assistente não grava os Escritórios, por exemplo).
  // Nas coleções com rascunhos fica em rascunho: só o Sócio publica.
  req.context = { ...req.context, traducaoAutomatica: true }
  const gravar = (data: Obj) => {
    const comum = { locale: lingua, data: data as never, overrideAccess: false, user: req.user, req, context: { traducaoAutomatica: true } }
    return alvo.tipo === 'colecao'
      ? payload.update({ collection: alvo.slug as 'paginas', id: alvo.id, draft: cfg.rascunhos, ...comum })
      : payload.updateGlobal({ slug: alvo.slug as 'inicio', ...comum })
  }

  // Uma tradução que não cumpre uma regra da ficha (por exemplo, o limite de caracteres das notícias)
  // não impede o resto: esse campo fica por traduzir e volta como aviso, para se acertar à mão.
  const avisos: string[] = []
  for (let tentativa = 0; ; tentativa++) {
    try {
      await gravar(dadosParaGravar(destino, tocados))
      break
    } catch (e) {
      const status = (e as { status?: number }).status
      if (status === 403) throw new ErroTraducao('O seu perfil não pode alterar esta ficha.', 403)
      const erros = errosDeValidacao(e)
      const corrigiveis = erros.filter((c) => c.path && repor(destino, antes, c.path))
      if (tentativa > 0 || corrigiveis.length === 0 || corrigiveis.length !== erros.length) {
        const detalhe = erros.map((c) => `${c.label ?? c.path ?? 'campo'}: ${c.message ?? 'inválido'}`).join('; ')
        throw new ErroTraducao(`Não foi possível gravar a tradução. ${detalhe || (e as Error).message}`, status === 400 ? 400 : 500)
      }
      for (const c of corrigiveis) avisos.push(`${c.label ?? c.path}: ${c.message ?? 'não cumpre as regras da ficha'} Fica por traduzir à mão.`)
    }
  }

  await gravarEstado(payload, { alvo: valorAlvo, lingua, estado: 'automatica', quem: 'traduzido', utilizador: req.user?.id, titulo, caracteres })
  return { titulo, textos: pedidos.length - avisos.length, caracteres, avisos }
}

type ErroCampo = { label?: string; path?: string; message?: string }
const errosDeValidacao = (e: unknown): ErroCampo[] => (e as { data?: { errors?: ErroCampo[] } }).data?.errors ?? []

/** Volta a pôr em `destino` o valor de `antes` no caminho do Payload (ex.: «noticias.0.texto»). */
export function repor(destino: Obj, antes: Obj, caminho: string): boolean {
  const partes = caminho.split('.')
  let d: unknown = destino
  let a: unknown = antes
  for (const p of partes.slice(0, -1)) {
    d = (d as Record<string, unknown> | undefined)?.[p]
    a = (a as Record<string, unknown> | undefined)?.[p]
    if (!d || typeof d !== 'object') return false
  }
  const ultima = partes[partes.length - 1]
  ;(d as Record<string, unknown>)[ultima] = a && typeof a === 'object' ? (a as Record<string, unknown>)[ultima] ?? null : null
  return true
}

/* ---------- «Copiar do português» (globais e coleções, nas línguas com revisão) ---------- */

export async function copiarAlvo(req: PayloadRequest, valorAlvo: string, lingua: LinguaRevisao) {
  const { payload } = req
  const alvo = lerAlvo(valorAlvo)
  const cfg = alvo && configDoAlvo(payload.config, alvo)
  if (!alvo || !cfg) throw new ErroTraducao('Ficha desconhecida.', 404)
  const [pt, destino] = await Promise.all([lerNaLingua(payload, alvo, cfg, 'pt'), lerNaLingua(payload, alvo, cfg, lingua)])
  if (!pt || !destino) throw new ErroTraducao('Ficha não encontrada.', 404)
  const tocados = copiarDoPortugues(cfg.campos, pt, destino)
  if (tocados.size === 0) return { campos: 0 }
  // Gravação feita à mão (não automática): um Assistente ou Advogado deixa a tradução à espera do Sócio.
  const comum = { locale: lingua, data: dadosParaGravar(destino, tocados) as never, overrideAccess: false, user: req.user, req }
  try {
    if (alvo.tipo === 'colecao') await payload.update({ collection: alvo.slug as 'paginas', id: alvo.id, draft: cfg.rascunhos, ...comum })
    else await payload.updateGlobal({ slug: alvo.slug as 'inicio', ...comum })
  } catch (e) {
    const status = (e as { status?: number }).status
    if (status === 403) throw new ErroTraducao('O seu perfil não pode alterar esta ficha.', 403)
    const detalhe = errosDeValidacao(e).map((c) => `${c.label ?? c.path ?? 'campo'}: ${c.message ?? 'inválido'}`).join('; ')
    throw new ErroTraducao(`Não foi possível copiar. ${detalhe || (e as Error).message}`, status === 400 ? 400 : 500)
  }
  return { campos: tocados.size }
}

/* ---------- Resumo (Definições › Traduções) ---------- */

export type LinhaResumo = {
  alvo: string
  titulo: string
  grupo: string
  editar: string
  total: number
  traduzidos: number
  estado: EstadoRevisao | null
  /** Com texto em PT, vazios na língua. */
  vazios: string[]
  /** Iguais ao português (depois de traduzida, contam como traduzidos). */
  iguais: string[]
  /** Vazios em português: nada a traduzir. */
  vaziosPT: string[]
}

/** Textos do site: cada texto alterado em PT conta; traduzido = alterado também na língua. */
function contarTextosSite(campos: CampoInfo[], doc: Obj, lingua: string, iguaisContam: boolean) {
  let total = 0
  let traduzidos = 0
  const vazios: string[] = []
  const iguais: string[] = []
  const visitar = (cs: CampoInfo[], dados: Obj | null) => {
    for (const c of cs) {
      if (c.type === 'json' && c.localized && c.name) {
        const valores = (dados?.[c.name] ?? {}) as Record<string, Obj | undefined>
        const pt = valores.pt ?? {}
        const destino = valores[lingua] ?? {}
        for (const [k, v] of Object.entries(pt)) {
          if (!temConteudo(v)) continue
          total++
          const rotulo = `${c.label ?? c.name} › ${k}`
          if (!temConteudo(destino[k])) vazios.push(rotulo)
          else if (destino[k] === v) {
            iguais.push(rotulo)
            if (iguaisContam) traduzidos++
          } else traduzidos++
        }
      } else if (c.type === 'tabs' && c.tabs) {
        for (const t of c.tabs) visitar(t.fields, t.name ? ((dados?.[t.name] as Obj) ?? null) : dados)
      } else if (c.fields) visitar(c.fields, c.name ? ((dados?.[c.name] as Obj) ?? null) : dados)
    }
  }
  visitar(campos, doc)
  // Os textos não alterados em PT usam os textos por omissão de cada língua: nada a traduzir.
  return { total, traduzidos, vazios, iguais, vaziosPT: [] as string[] }
}

export async function resumo(payload: Payload, lingua: LinguaRevisao): Promise<LinhaResumo[]> {
  const admin = payload.config.routes.admin
  const { docs: registos } = await payload.find({
    collection: TRADUCOES_SLUG,
    where: { lingua: { equals: lingua } },
    limit: 5000,
    pagination: false,
    depth: 0,
    overrideAccess: true,
  })
  const estados = new Map((registos as unknown as Registo[]).map((r) => [r.alvo, r.estado]))
  const linhas: LinhaResumo[] = []

  for (const c of payload.config.collections) {
    const alvoBase: Alvo = { tipo: 'colecao', slug: c.slug, id: '0' }
    const cfg = configDoAlvo(payload.config, alvoBase)
    if (!cfg) continue
    const { docs } = await payload.find({ collection: c.slug as 'paginas', locale: 'all', draft: cfg.rascunhos, depth: 0, limit: 500, pagination: false, overrideAccess: true })
    for (const d of docs as unknown as Obj[]) {
      const alvo = alvoDeColecao(c.slug, d.id as string)
      const estado = estados.get(alvo) ?? null
      const e = estadoTraducao(cfg.campos, d, lingua, 'pt', { iguaisContam: Boolean(estado) })
      const t = cfg.titulo ? (d[cfg.titulo] as Record<string, unknown> | string | undefined) : undefined
      const titulo = (typeof t === 'string' ? t : (t?.pt as string | undefined)) || `${cfg.rotulo} ${d.id}`
      linhas.push({
        alvo,
        titulo,
        grupo: cfg.rotulo,
        editar: `${admin}/collections/${c.slug}/${d.id}?locale=${lingua}`,
        total: e.total,
        traduzidos: e.traduzidos,
        estado,
        vazios: e.vazios,
        iguais: e.iguais,
        vaziosPT: e.vaziosPT,
      })
    }
  }
  for (const g of payload.config.globals) {
    const alvoG: Alvo = { tipo: 'global', slug: g.slug }
    const cfg = configDoAlvo(payload.config, alvoG)
    if (!cfg) continue
    const d = (await payload.findGlobal({ slug: g.slug as 'inicio', locale: 'all', depth: 0, overrideAccess: true })) as unknown as Obj
    const alvo = alvoDeGlobal(g.slug)
    const estado = estados.get(alvo) ?? null
    const e = g.slug === TEXTOS_SITE_SLUG ? contarTextosSite(cfg.campos, d, lingua, Boolean(estado)) : estadoTraducao(cfg.campos, d, lingua, 'pt', { iguaisContam: Boolean(estado) })
    linhas.push({
      alvo,
      titulo: cfg.rotulo,
      grupo: 'Definições gerais',
      editar: `${admin}/globals/${g.slug}?locale=${lingua}`,
      total: e.total,
      traduzidos: e.traduzidos,
      estado,
      vazios: e.vazios,
      iguais: e.iguais,
      vaziosPT: e.vaziosPT,
    })
  }
  return linhas
}
