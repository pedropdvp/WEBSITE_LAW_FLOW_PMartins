/**
 * Revisão das traduções nas fichas traduzíveis (lib/revisao-traducao.ts):
 *
 * - depois de gravar noutra língua: um Assistente ou Advogado que altera uma
 *   tradução visível no site deixa-a «revista», à espera do OK do Sócio;
 * - ao ler para o site (leitura() em lib/site-data.ts passa `context.site`):
 *   numa língua por aprovar, os textos da ficha vêm em português.
 *
 * Nunca bloqueiam a gravação nem a leitura: um erro fica só no registo.
 */
import type {
  CollectionAfterChangeHook,
  CollectionAfterReadHook,
  CollectionConfig,
  Field,
  GlobalAfterChangeHook,
  GlobalAfterReadHook,
  GlobalConfig,
  PayloadRequest,
  RequestContext,
} from 'payload'

import { isSocio } from '@/access/roles'
import type { CampoInfo } from '@/lib/estado-traducao'
import { alvoDeColecao, alvoDeGlobal, aposGravacao, ehLinguaRevisao, reporTextosPT } from '@/lib/revisao-traducao'
import { alvosPorAprovar, gravarEstado, lerRegisto, TEXTOS_SITE_SLUG } from '@/lib/traducoes-servidor'

type Obj = Record<string, unknown>

async function registarGravacao(req: PayloadRequest, alvo: string, titulo?: string) {
  if (!req.user || req.context?.traducaoAutomatica || req.context?.revisaoTraducao) return
  const lingua = req.locale
  if (!ehLinguaRevisao(lingua)) return
  try {
    const atual = await lerRegisto(req.payload, alvo, lingua)
    const novo = aposGravacao(atual?.estado ?? null, isSocio(req.user))
    if (novo && novo !== (atual?.estado ?? null)) {
      await gravarEstado(req.payload, { alvo, lingua, estado: novo, quem: 'revisto', utilizador: req.user.id, titulo })
    }
  } catch (e) {
    req.payload.logger.error({ err: e }, 'Revisão da tradução: estado depois de gravar')
  }
}

async function paraOSite(req: PayloadRequest, context: RequestContext | undefined, doc: Obj, alvo: string, campos: Field[], lerPT: () => Promise<unknown>) {
  if (!context?.site) return doc
  const lingua = req.locale
  if (!ehLinguaRevisao(lingua)) return doc
  try {
    if (!(await alvosPorAprovar(req.payload, lingua)).has(alvo)) return doc
    const pt = (await lerPT()) as Obj | null
    if (pt) reporTextosPT(campos as unknown as CampoInfo[], doc, pt)
  } catch (e) {
    req.payload.logger.error({ err: e }, 'Revisão da tradução: leitura para o site')
  }
  return doc
}

const temPainel = (campos: Field[]) => campos.some((f) => 'name' in f && f.name === 'estadoTraducao')

export function withRevisaoTraducao(c: CollectionConfig): CollectionConfig {
  if (!temPainel(c.fields)) return c
  const titulo = c.admin?.useAsTitle
  const depois: CollectionAfterChangeHook = async ({ doc, req, collection }) => {
    const t = titulo ? (doc as Obj)[titulo] : undefined
    await registarGravacao(req, alvoDeColecao(collection.slug, doc.id), typeof t === 'string' ? t : undefined)
    return doc
  }
  const ler: CollectionAfterReadHook = ({ doc, req, context, collection }) =>
    paraOSite(req, context, doc as Obj, alvoDeColecao(collection.slug, (doc as Obj).id as string), collection.fields, () =>
      req.payload.findByID({ collection: collection.slug as 'paginas', id: (doc as Obj).id as string, locale: 'pt', fallbackLocale: false, depth: 0, overrideAccess: true }).catch(() => null),
    )
  return {
    ...c,
    hooks: { ...c.hooks, afterChange: [...(c.hooks?.afterChange ?? []), depois], afterRead: [...(c.hooks?.afterRead ?? []), ler] },
  }
}

export function withRevisaoTraducaoGlobal(g: GlobalConfig): GlobalConfig {
  if (!temPainel(g.fields) && g.slug !== TEXTOS_SITE_SLUG) return g
  const depois: GlobalAfterChangeHook = async ({ doc, req, global }) => {
    await registarGravacao(req, alvoDeGlobal(global.slug), typeof global.label === 'string' ? global.label : global.slug)
    return doc
  }
  // Textos do site: a leitura para o site trata-os em getTextos() (lib/site-data.ts).
  const ler: GlobalAfterReadHook = ({ doc, req, context, global }) =>
    paraOSite(req, context, doc as Obj, alvoDeGlobal(global.slug), global.fields, () =>
      req.payload.findGlobal({ slug: global.slug as 'inicio', locale: 'pt', fallbackLocale: false, depth: 0, overrideAccess: true }).catch(() => null),
    )
  return {
    ...g,
    hooks: { ...g.hooks, afterChange: [...(g.hooks?.afterChange ?? []), depois], afterRead: [...(g.hooks?.afterRead ?? []), ler] },
  }
}
