import type { MetadataRoute } from 'next'

import { LANG_HTML, LINGUA_BASE, versaoNaLingua } from '@/lib/rotas'
import { absoluto } from '@/lib/seo'
import { getArtigos, getEquipa, getEscondidos, getLinguasAtivas, getMapaSlugs, getPaginasVisiveis, linksEm } from '@/lib/site-data'
import { caminhoEscondido } from '@/lib/visibilidade'

export const dynamic = 'force-dynamic'

/**
 * sitemap.xml: só o que está visível no site (menu do topo, páginas por
 * blocos, advogados, informação legal e mapa do site). Uma página escondida no
 * back-office (ex.: Agendamento) sai também daqui.
 *
 * Cada página aparece em cada língua ligada em que já está traduzida
 * (lib/rotas.ts, versaoNaLingua), com as versões das outras línguas como
 * alternativas (hreflang) e x-default em português.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [menu, legais, paginas, equipa, artigos, esc, ativas, mapa] = await Promise.all([
    linksEm('menu-topo'),
    linksEm('rodape-legal'),
    getPaginasVisiveis(),
    getEquipa(),
    getArtigos(),
    getEscondidos(),
    getLinguasAtivas(),
    getMapaSlugs(),
  ])
  const caminhos = new Map<string, Date | undefined>()
  const juntar = (c: string, quando?: string | null) => {
    const limpo = c.split('#')[0].split('?')[0]
    // «Visível no site» desligado no back-office: fora do sitemap.
    if (limpo.startsWith('/') && !caminhos.has(limpo) && !caminhoEscondido(limpo, esc)) caminhos.set(limpo, quando ? new Date(quando) : undefined)
  }
  juntar('/')
  for (const l of menu) juntar(l.link)
  for (const p of paginas) juntar(`/${p.slug}`, p.updatedAt)
  for (const p of equipa) juntar(`/equipa/${p.slug}`, p.updatedAt)
  for (const a of artigos) juntar(`/artigos/${a.slug}`, a.updatedAt)
  for (const l of legais) juntar(l.link)
  juntar('/mapa-do-site')
  return [...caminhos].flatMap(([c, quando]) => {
    const versoes = ativas.map((l) => ({ l, ...versaoNaLingua(c, l, mapa) })).filter((v) => v.traduzida)
    const languages: Record<string, string> = Object.fromEntries(versoes.map((v) => [LANG_HTML[v.l], absoluto(v.href)]))
    const pt = versoes.find((v) => v.l === LINGUA_BASE)
    if (pt) languages['x-default'] = absoluto(pt.href)
    return versoes.map((v) => ({
      url: absoluto(v.href),
      ...(quando ? { lastModified: quando } : {}),
      changeFrequency: c === '/' ? ('weekly' as const) : ('monthly' as const),
      priority: c === '/' ? 1 : c.split('/').length > 2 ? 0.6 : 0.8,
      ...(versoes.length > 1 ? { alternates: { languages } } : {}),
    }))
  })
}
