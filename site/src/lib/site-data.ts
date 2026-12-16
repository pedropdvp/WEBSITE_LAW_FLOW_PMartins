/**
 * Leitura do conteúdo publicado para o site público. Sem utilizador e com
 * overrideAccess desligado: o Payload aplica as mesmas regras de acesso que a
 * API pública, por isso rascunhos nunca chegam aqui. Objetos com "Visível"
 * desligado no back-office também ficam de fora (soVisiveis).
 */
import config from '@payload-config'
import { draftMode, headers } from 'next/headers'
import { getPayload, type Where } from 'payload'
import { cache } from 'react'

import { alvoDeColecao, alvoDeGlobal, ehLinguaRevisao, LINGUAS_REVISAO } from './revisao-traducao'
import { alvosPorAprovar } from './traducoes-servidor'

import { lerPlataforma } from '@/access/modulos'
import { isStaff } from '@/access/roles'
import { soVisiveis } from '@/fields/common'
import { env } from '@/lib/env'
import type { Link } from '@/payload-types'

import { HEX } from './contrast'
import { fmt, juntarTextos, nomeCurto, porOmissao, TEXTOS, type Textos } from '@/i18n/site'

import { linguaAtual } from './lingua'
import { LINGUA_BASE, LINGUAS_IMPLEMENTADAS, LINGUAS_SITE, type LinguaSite, type MapaSlugs } from './rotas'
import { caminhoDisponivel, type ChaveModulo, moduloLigado } from './modulos'
import { ehAgendamento, ehTextoProvisorio, MENUS_COM_AGENDAMENTO, ORDEM_AGENDAMENTO_MENU, PAGINAS_DE_LISTA, type PaginaDeLista } from './paginas-fixas'
import { caminhoEscondido, escondidosDe } from './visibilidade'

export const getCMS = cache(() => getPayload({ config }))

/**
 * Plano e funcionalidades do cliente (Plataforma). Uma funcionalidade
 * desligada sai do site: páginas (404), menus, pesquisa, sitemap e llms.txt.
 */
export const getPlataformaSite = cache(async () => lerPlataforma(await getCMS()))
export const siteTem = async (chave: ChaveModulo) => moduloLigado(await getPlataformaSite(), chave)
export const caminhoNoSite = async (endereco: string | null | undefined) => caminhoDisponivel(await getPlataformaSite(), endereco)

/**
 * «Visível no site» desligado nos menus do back-office: páginas (e fichas) que
 * não abrem e saem dos menus, da pesquisa e do sitemap (lib/visibilidade.ts).
 * Lê sempre a versão publicada, mesmo na pré-visualização.
 */
export const getEscondidos = cache(async () => {
  const payload = await getCMS()
  const [paginas, contactos] = await Promise.all([
    payload.find({
      collection: 'paginas',
      where: { visivel: { equals: false } },
      select: { slug: true },
      depth: 0,
      limit: 200,
      pagination: false,
      overrideAccess: true,
      // Slug traduzível: escondida em todas as línguas.
      locale: 'all',
    }),
    payload.findGlobal({ slug: 'pagina-contactos', depth: 0, overrideAccess: true }).catch(() => null),
  ])
  const slugs = paginas.docs
    .flatMap((p) => (p.slug && typeof p.slug === 'object' ? Object.values(p.slug as Record<string, string | null>) : [p.slug]))
    .filter((x): x is string => Boolean(x))
  return escondidosDe(slugs, (contactos as { visivel?: boolean | null } | null)?.visivel === false)
})

/** Este endereço do site está escondido no back-office? */
export const escondido = async (endereco: string | null | undefined) => caminhoEscondido(endereco, await getEscondidos())

/**
 * Como ler o conteúdo neste pedido. Normalmente, como um visitante (só o que
 * está publicado). Na pré-visualização do back-office (modo rascunho ligado
 * em /pre-visualizar e sessão da equipa), lê os rascunhos com as permissões de
 * quem está a pré-visualizar.
 */
export const leitura = cache(async () => {
  // Na língua do endereço (/en/…); o que não estiver traduzido vem em português.
  // context.site: numa língua com a tradução por aprovar, a ficha vem em português (hooks/revisao-traducao.ts).
  const base = { overrideAccess: false as const, locale: await linguaAtual(), fallbackLocale: LINGUA_BASE, context: { site: true } as Record<string, unknown> }
  if (!(await draftMode()).isEnabled) return base
  const payload = await getCMS()
  const { user } = await payload.auth({ headers: await cabecalhosLeitura() })
  // Pré-visualização da equipa: vê também as traduções por aprovar, para as rever.
  return isStaff(user) ? { ...base, context: {}, draft: true as const, user } : base
})

/**
 * Procura por slug na língua do pedido e, se não houver, pelo slug português:
 * /en/practice-areas/imigracao-e-nacionalidade abre a área mesmo sem slug em
 * inglês (e mostra-a em inglês, com o que estiver traduzido).
 */
async function porSlug<C extends 'paginas' | 'areas' | 'artigos' | 'advogados'>(collection: C, slug: string, depth: number, extra?: Where) {
  const payload = await getCMS()
  const ler = await leitura()
  const where = (s: string): Where => ({ and: [{ slug: { equals: s } }, ...(extra ? [extra] : [])] })
  const res = await payload.find({ collection, where: where(slug), depth, limit: 1, ...ler })
  if (res.docs[0] || ler.locale === LINGUA_BASE) return res.docs[0] ?? null
  const pt = await payload.find({ collection, where: where(slug), depth: 0, limit: 1, select: { slug: true }, ...ler, locale: LINGUA_BASE })
  const id = (pt.docs[0] as { id?: number | string } | undefined)?.id
  if (!id) return null
  const doc = await payload.find({ collection, where: { id: { equals: id } }, depth, limit: 1, ...ler })
  return doc.docs[0] ?? null
}

/**
 * Slugs traduzidos (Páginas, Áreas, Artigos e Equipa publicados), para as ligações do
 * site levarem ao endereço da língua (lib/rotas.ts). Sem tradução, o slug PT.
 */
export const getMapaSlugs = cache(async (): Promise<MapaSlugs> => {
  const payload = await getCMS()
  const mapa: MapaSlugs = {}
  // Traduções por aprovar: o endereço nessa língua ainda não conta (o site mostra a ficha em português).
  const porAprovar = Object.fromEntries(await Promise.all(LINGUAS_REVISAO.map(async (l) => [l, await alvosPorAprovar(payload, l)] as const)))
  for (const collection of ['paginas', 'areas', 'artigos', 'advogados'] as const) {
    const res = await payload.find({ collection, select: { slug: true }, depth: 0, limit: 500, pagination: false, overrideAccess: false, locale: 'all' })
    const porColecao: NonNullable<MapaSlugs[typeof collection]> = {}
    for (const doc of res.docs) {
      const valor = doc.slug as unknown
      const traducoes = { ...((valor && typeof valor === 'object' ? valor : { [LINGUA_BASE]: valor }) as Partial<Record<(typeof LINGUAS_SITE)[number], string>>) }
      for (const l of LINGUAS_REVISAO) if (porAprovar[l]?.has(alvoDeColecao(collection, doc.id))) delete traducoes[l]
      for (const s of Object.values(traducoes)) if (s) porColecao[s] = traducoes
    }
    mapa[collection] = porColecao
  }
  return mapa
})

/**
 * Cabeçalhos para reconhecer a sessão da equipa ao ler rascunhos. O Payload só
 * aceita o cookie de sessão com o cabeçalho Origin (proteção CSRF), que o
 * navegador não envia ao abrir uma página. Só para leituras e só em pedidos
 * vindos do próprio site (Sec-Fetch-Site), acrescenta-se a origem do site.
 */
export async function cabecalhosLeitura(): Promise<Headers> {
  const h = new Headers(await headers())
  const sitio = h.get('sec-fetch-site')
  if (!h.get('origin') && (sitio === 'same-origin' || sitio === 'none')) h.set('origin', env.serverURL)
  return h
}

/** Pré-visualização ativa neste pedido (para a faixa "Pré-visualização" do site). */
export const emPreVisualizacao = async () => {
  const l = await leitura()
  return 'draft' in l && Boolean(l.draft)
}

export const getGlobals = cache(async () => {
  const payload = await getCMS()
  const [marca, tema, inicio, idiomas, cabecalho, fundo] = await Promise.all([
    payload.findGlobal({ slug: 'marca', depth: 1, ...(await leitura()) }),
    payload.findGlobal({ slug: 'tema', ...(await leitura()) }),
    payload.findGlobal({ slug: 'inicio', depth: 1, ...(await leitura()) }),
    payload.findGlobal({ slug: 'idiomas', ...(await leitura()) }),
    payload.findGlobal({ slug: 'cabecalho', ...(await leitura()) }),
    payload.findGlobal({ slug: 'fundo', depth: 1, ...(await leitura()) }),
  ])
  return { marca, tema, inicio, idiomas, cabecalho, fundo }
})

/**
 * Textos fixos do site na língua do pedido: os do dicionário (i18n/site) com o
 * que o escritório alterou em Definições › Textos do site, nessa língua.
 */
export const getTextos = cache(async (): Promise<Textos> => {
  const lingua = await linguaAtual()
  const payload = await getCMS()
  // Sem recurso ao português: um texto alterado só em PT não pode aparecer na página inglesa.
  // Textos alterados nessa língua ainda por aprovar: valem os textos por omissão da língua.
  const porAprovar = ehLinguaRevisao(lingua) && (await alvosPorAprovar(payload, lingua)).has(alvoDeGlobal('textos-site'))
  const doBackoffice = porAprovar
    ? null
    : await payload.findGlobal({ slug: 'textos-site', locale: lingua, fallbackLocale: false, depth: 0, overrideAccess: false }).catch(() => null)
  return juntarTextos(TEXTOS[lingua], doBackoffice)
})

/** Línguas que o público vê: o português e as ligadas em Definições › Idiomas que já têm as páginas prontas. */
export const getLinguasAtivas = cache(async (): Promise<LinguaSite[]> => {
  const { idiomas } = await getGlobals()
  return LINGUAS_SITE.filter((l) => l === LINGUA_BASE || (Boolean((idiomas as unknown as Record<string, unknown> | null)?.[l]) && LINGUAS_IMPLEMENTADAS.includes(l)))
})

/** Nome curto do escritório para {escritorio} (Definições › Marca, a denominação até à vírgula). */
export const getNomeEscritorio = cache(async (): Promise<string> => nomeCurto((await getGlobals()).marca?.nome))

export const getEscritorios = cache(async () => {
  const payload = await getCMS()
  const res = await payload.find({
    collection: 'escritorios',
    where: soVisiveis,
    sort: 'nome',
    depth: 0,
    ...(await leitura()),
  })
  return res.docs
})

export type RedeSocial = 'linkedin' | 'facebook' | 'instagram' | 'tiktok' | 'youtube' | 'x' | 'personalizada'
export type LinkSite = {
  id: number | string
  rotulo: string
  link: string
  estilo: 'principal' | 'secundario'
  /** Só nas redes sociais: a rede (escolhida ou reconhecida pelo endereço) e o logotipo próprio. */
  rede?: RedeSocial | null
  icone?: { url: string; alt: string } | null
}

/** Rede social reconhecida pelo endereço, quando não foi escolhida no back-office. */
export function redePorEndereco(url: string): RedeSocial | null {
  const host = (() => {
    try {
      return new URL(url).hostname.replace(/^www\./, '')
    } catch {
      return ''
    }
  })()
  if (/(^|\.)linkedin\.com$/.test(host)) return 'linkedin'
  if (/(^|\.)(facebook\.com|fb\.com)$/.test(host)) return 'facebook'
  if (/(^|\.)instagram\.com$/.test(host)) return 'instagram'
  if (/(^|\.)tiktok\.com$/.test(host)) return 'tiktok'
  if (/(^|\.)(youtube\.com|youtu\.be)$/.test(host)) return 'youtube'
  if (/(^|\.)(x\.com|twitter\.com)$/.test(host)) return 'x'
  return null
}

/**
 * Todos os links visíveis do site (back-office → Links), por ordem. Usar
 * linksEm() para os de um sítio: menu do topo, rodapé, botões...
 */
export const getLinks = cache(async () => {
  const payload = await getCMS()
  const res = await payload.find({
    collection: 'links',
    where: soVisiveis,
    sort: ['ordem', 'createdAt'],
    depth: 1, // logotipos das redes sociais personalizadas
    limit: 200,
    ...(await leitura()),
  })
  return res.docs
})

export async function linksEm(local: NonNullable<Link['locais']>[number]): Promise<LinkSite[]> {
  const menu = MENUS_COM_AGENDAMENTO.includes(local)
  const entradas: { ordem: number; item: LinkSite }[] = (await getLinks())
    .filter((l) => l.locais?.includes(local))
    // O Agendamento entra nos menus pela visibilidade da página (ver abaixo), nunca por um link.
    .filter((l) => !(menu && ehAgendamento(l.endereco)))
    .map((l) => ({
      ordem: l.ordem ?? 100,
      item: {
        id: l.id,
        rotulo: l.rotulo ?? '',
        link: (l.endereco ?? '').trim(),
        estilo: l.estilo === 'secundario' ? ('secundario' as const) : ('principal' as const),
      },
    }))
  if (menu) {
    // Página Agendamento publicada e com "Visível" ligado (Menus > Agendamentos): aparece no menu,
    // com o texto, a ordem e os menus do quadro «Menu do site» (ou, sem quadro gravado, o título da
    // página, nos dois menus, na posição 50).
    // Pelo slug português: noutra língua, o da página é traduzido («booking», «prise-de-rendez-vous»…).
    const pagina = (await getPaginasVisiveis()).find((p) => p.slugPT === 'agendamento')
    const quadro = (await getLinks()).find((l) => ehAgendamento(l.endereco) && (l.locais ?? []).some((x) => MENUS_COM_AGENDAMENTO.includes(x)))
    if (pagina && (!quadro || quadro.locais?.includes(local))) {
      entradas.push({
        ordem: quadro?.ordem ?? ORDEM_AGENDAMENTO_MENU,
        item: { id: 'pagina-agendamento', rotulo: quadro?.rotulo || pagina.titulo || '', link: '/agendamento', estilo: 'principal' },
      })
    }
  }
  const [plataforma, esc] = await Promise.all([getPlataformaSite(), getEscondidos()])
  return entradas
    .filter((e) => caminhoDisponivel(plataforma, e.item.link) && !caminhoEscondido(e.item.link, esc))
    .sort((a, b) => a.ordem - b.ordem)
    .map((e) => e.item)
}

/**
 * Redes sociais visíveis do rodapé (Definições > Redes Sociais), por ordem: o
 * LinkedIn primeiro e as novas a seguir, lado a lado.
 */
export const getRedesSociais = cache(async (): Promise<LinkSite[]> => {
  const payload = await getCMS()
  // «Visível no site» de Definições > Redes Sociais (guardado em Rodapé).
  const rodape = await getRodape()
  if ((rodape as { redesVisiveis?: boolean | null } | null)?.redesVisiveis === false) return []
  const res = await payload.find({
    collection: 'redes-sociais',
    where: soVisiveis,
    sort: ['ordem', 'createdAt'],
    depth: 1,
    limit: 50,
    ...(await leitura()),
  })
  return res.docs.map((r) => ({
    id: r.id,
    rotulo: r.nome ?? '',
    link: (r.endereco ?? '').trim(),
    estilo: 'principal' as const,
    rede: (r.rede as RedeSocial | null | undefined) || redePorEndereco((r.endereco ?? '').trim()),
    icone: r.rede === 'personalizada' ? mediaURL(r.icone) : null,
  }))
})

export const getRodape = cache(async () => {
  const payload = await getCMS()
  return payload.findGlobal({ slug: 'rodape', depth: 1, ...(await leitura()) })
})

/** Fundo do Mapa do site e da página 404 (Definições › Textos do site), com a fotografia já lida. */
export const getFundosTextos = cache(async () => {
  const payload = await getCMS()
  const g = await payload
    .findGlobal({ slug: 'textos-site', depth: 1, select: { fundoMapa: true, fundoErros: true }, ...(await leitura()) })
    .catch(() => null)
  return { mapa: g?.fundoMapa ?? null, erros: g?.fundoErros ?? null }
})

export const getBotoes = cache(async () => {
  const payload = await getCMS()
  return payload.findGlobal({ slug: 'botoes', depth: 0, ...(await leitura()) })
})

export async function getPagina(slug: string) {
  // Página de uma funcionalidade desligada (ex.: /agendamento): fica fora do site.
  if (!(await caminhoNoSite(`/${slug}`))) return null
  return porSlug('paginas', slug, 1, soVisiveis)
}

/** A mesma página noutra língua (ex.: a versão portuguesa de uma página legal por rever). */
export async function getPaginaNaLingua(id: number | string, locale: (typeof LINGUAS_SITE)[number]) {
  const payload = await getCMS()
  const res = await payload.find({ collection: 'paginas', where: { id: { equals: id } }, depth: 1, limit: 1, ...(await leitura()), locale })
  return res.docs[0] ?? null
}

/**
 * Título grande e introdução das páginas de lista (/artigos, /equipa,
 * /areas-de-pratica), da página com o mesmo endereço; sem ela (ou com o texto
 * provisório do seed), os textos de sempre. A pré-visualização lê o rascunho.
 */
export async function getTextosLista(slug: PaginaDeLista) {
  const base = PAGINAS_DE_LISTA[slug]
  const [t, escritorio] = await Promise.all([getTextos(), getNomeEscritorio()])
  // Os textos por omissão na língua da página (base é o português, também usado no back-office e no seed).
  const lingua = {
    artigos: { seccao: t.artigos.titulo, titulo: t.artigos.tituloLista, introducao: '' },
    equipa: { seccao: t.equipa.titulo, titulo: fmt(t.inicio.equipaTitulo, { escritorio }), introducao: '' },
    'areas-de-pratica': { seccao: t.pesquisa.grupoAreas, titulo: t.pesquisa.grupoAreas, introducao: t.areas.introducao },
  }[slug]
  // O slug destas páginas é a chave (português); o texto vem na língua do pedido.
  const p = await porSlug('paginas', slug, 1)
  // Ainda com o texto por omissão em português (recurso ao PT, sem tradução): vale o da língua.
  const titulo = porOmissao(p?.titulo, base.titulo, lingua.titulo)
  const intro = p ? (ehTextoProvisorio(p.introducao) ? '' : porOmissao(p.introducao, base.introducao, p.introducao?.trim() ? lingua.introducao : '')) : lingua.introducao
  // Distâncias verticais da página (Menus › Equipa/Áreas/Artigos › topo da lista); null = «Por defeito».
  return { seccao: lingua.seccao, titulo, introducao: intro, distancias: p?.distancias ?? null, fundo: p?.fundo ?? null }
}

/** "+351 210 962 328" → "tel:+351210962328" */
export function telHref(numero: string): string {
  return `tel:${numero.replace(/[^\d+]/g, '')}`
}

export async function getAreas() {
  const payload = await getCMS()
  const res = await payload.find({
    collection: 'areas',
    where: soVisiveis,
    sort: 'ordem',
    depth: 0,
    limit: 50,
    ...(await leitura()),
  })
  return res.docs
}

/** Ligações para abrir a morada nas aplicações de mapas. */
export function mapLinks(morada: string): { nome: string; href: string }[] {
  const q = encodeURIComponent(`${morada}, Portugal`)
  return [
    { nome: 'Google Maps', href: `https://www.google.com/maps/search/?api=1&query=${q}` },
    { nome: 'Apple Maps', href: `https://maps.apple.com/?q=${q}` },
    { nome: 'Waze', href: `https://waze.com/ul?q=${q}&navigate=yes` },
  ]
}

export async function getEquipa() {
  const payload = await getCMS()
  const res = await payload.find({
    collection: 'advogados',
    where: soVisiveis,
    sort: 'ordem',
    depth: 1,
    limit: 50,
    ...(await leitura()),
  })
  return res.docs
}

/** Perfil de um advogado pelo slug da língua do pedido ou, sem ele, pelo português (o slug é por língua desde 27-11-2026). */
export async function getAdvogado(slug: string) {
  return porSlug('advogados', slug, 1, soVisiveis)
}

type Modo = { fundo?: string; superficie?: string; texto?: string; textoCorpo?: string; botao?: string; textoBotao?: string; kicker?: string }

/** Converte o global Tema em variáveis CSS, com os mesmos seletores de tokens.css. */
export function themeCSS(tema: { claro?: Modo; escuro?: Modo } | null | undefined): string {
  const vars = (m?: Modo, comFundos = true) => {
    if (!m) return ''
    const map: [string, string | undefined][] = [
      ...(comFundos
        ? ([
            ['--surface', m.fundo],
            ['--surface-raised', m.superficie],
          ] as [string, string | undefined][])
        : []),
      ['--ink', m.texto],
      ['--ink-body', m.textoCorpo],
      ['--cta', m.botao],
      ['--on-cta', m.textoBotao],
      ['--kicker', m.kicker],
    ]
    return map
      .filter(([, v]) => typeof v === 'string' && HEX.test(v))
      .map(([k, v]) => `${k}:${v};`)
      .join('')
  }
  const dark = vars(tema?.escuro)
  const darkHdr = vars(tema?.escuro, false)
  return (
    `:root{${vars(tema?.claro)}}` +
    `@media (prefers-color-scheme: dark){:root:not([data-theme="light"]){${dark}}}` +
    `:root[data-theme="dark"]{${dark}}` +
    // Barra do topo no modo escuro: cores do tema escuro
    (darkHdr
      ? `:root[data-theme="dark"] header.hdr{${darkHdr}}` +
        `@media (prefers-color-scheme: dark){:root:not([data-theme="light"]) header.hdr{${darkHdr}}}`
      : '')
  )
}

export function mediaURL(m: unknown, size?: 'cartao' | 'largo'): { url: string; alt: string; width?: number; height?: number } | null {
  if (!m || typeof m !== 'object') return null
  const doc = m as {
    url?: string
    alt?: string
    width?: number
    height?: number
    sizes?: Record<string, { url?: string; width?: number; height?: number }>
  }
  const s = size ? doc.sizes?.[size] : undefined
  const url = s?.url ?? doc.url
  if (!url) return null
  return { url, alt: doc.alt ?? '', width: s?.width ?? doc.width, height: s?.height ?? doc.height }
}

/** grupo: chave interna (o nome mostrado vem dos textos do site). inicial: aparece antes de se escrever (páginas do menu e por blocos). */
export type ItemPesquisa = { grupo: 'Áreas de prática' | 'Advogados' | 'Artigos' | 'Páginas'; titulo: string; sub: string; href: string; texto: string; inicial?: boolean }

/** Páginas por blocos visíveis (Sobre Nós, políticas...), para a pesquisa e o mapa do site. */
export const getPaginasVisiveis = cache(async () => {
  const payload = await getCMS()
  const res = await payload.find({
    collection: 'paginas',
    where: soVisiveis,
    sort: 'titulo',
    depth: 0,
    limit: 100,
    ...(await leitura()),
    select: { titulo: true, slug: true, introducao: true, updatedAt: true },
  })
  const [plataforma, mapa] = await Promise.all([getPlataformaSite(), getMapaSlugs()])
  // slugPT: o endereço português da página, para reconhecer as páginas fixas (Agendamento…) em qualquer língua.
  return res.docs
    .map((p) => ({ ...p, slugPT: (p.slug && mapa.paginas?.[p.slug]?.pt) || p.slug }))
    .filter((p) => caminhoDisponivel(plataforma, `/${p.slugPT}`))
})

/**
 * Índice da pesquisa do topo (Ctrl/Cmd + K): só o que está visível no site.
 * Áreas (com subáreas e frase), advogados, páginas do menu, páginas por
 * blocos, escritórios e informação legal. Um destino aparece uma só vez.
 */
export async function getIndicePesquisa(): Promise<ItemPesquisa[]> {
  const [areas, equipa, paginas, escritorios, menu, legais, artigos, t] = await Promise.all([
    getAreas(),
    getEquipa(),
    getPaginasVisiveis(),
    getEscritorios(),
    linksEm('menu-topo'),
    linksEm('rodape-legal'),
    getArtigos(),
    getTextos(),
  ])
  const tiposArtigo = tiposDeArtigo(t)
  const itens: ItemPesquisa[] = [
    ...areas.map((a) => ({
      grupo: 'Áreas de prática' as const,
      titulo: a.nome ?? '',
      sub: a.frase ?? t.pesquisa.subArea,
      href: `/areas-de-pratica/${a.slug}`,
      texto: [a.nome, a.curto, a.frase, ...(a.subareas ?? []).filter((s) => s.visivel !== false).map((s) => s.nome)].filter(Boolean).join(' '),
    })),
    ...artigos.map((a) => ({
      grupo: 'Artigos' as const,
      titulo: a.titulo ?? '',
      sub: [tiposArtigo[a.tipo ?? ''], typeof a.autor === 'object' && a.autor ? a.autor.nome : null].filter(Boolean).join(' · '),
      href: `/artigos/${a.slug}`,
      texto: `${a.titulo} ${a.resumo ?? ''} ${a.fonte ?? ''}`,
    })),
    ...equipa.map((p) => ({ grupo: 'Advogados' as const, titulo: p.nome ?? '', sub: p.cargo ?? t.pesquisa.subAdvogado, href: `/equipa/${p.slug}`, texto: p.nome ?? '' })),
    ...menu.filter((l) => l.link.startsWith('/')).map((l) => ({ grupo: 'Páginas' as const, titulo: l.rotulo, sub: t.pesquisa.subPagina, href: l.link, texto: l.rotulo, inicial: true })),
    ...paginas.map((p) => ({ grupo: 'Páginas' as const, titulo: p.titulo ?? p.slug ?? '', sub: t.pesquisa.subPagina, href: `/${p.slug}`, texto: `${p.titulo ?? ''} ${p.introducao ?? ''}`, inicial: true })),
    ...escritorios.map((e) => ({
      grupo: 'Páginas' as const,
      titulo: fmt(t.contactos.escritorioDe, { nome: e.nome }),
      sub: [e.morada, e.codigoPostal, e.cidade].filter(Boolean).join(', '),
      href: '/contactos',
      texto: `${e.nome} ${e.morada} ${e.cidade} escritório morada contactos`,
    })),
    ...legais.filter((l) => l.link.startsWith('/')).map((l) => ({ grupo: 'Páginas' as const, titulo: l.rotulo, sub: t.pesquisa.subLegal, href: l.link, texto: l.rotulo })),
    { grupo: 'Páginas', titulo: t.mapa.titulo, sub: t.pesquisa.subMapa, href: '/mapa-do-site', texto: `${t.mapa.titulo} mapa do site páginas índice` },
  ]
  // Um destino uma só vez (o menu e as páginas por blocos repetem-se); os
  // escritórios levam todos a Contactos e distinguem-se pelo nome.
  const vistos = new Set<string>()
  const [plataforma, esc] = await Promise.all([getPlataformaSite(), getEscondidos()])
  return itens.filter((i) => {
    if (!caminhoDisponivel(plataforma, i.href) || caminhoEscondido(i.href, esc)) return false
    const chave = i.titulo.startsWith('Escritório de ') ? `${i.href}|${i.titulo}` : i.href
    if (vistos.has(chave)) return false
    vistos.add(chave)
    return true
  })
}

export const TIPOS_ARTIGO: Record<string, string> = {
  opiniao: 'Artigo de opinião',
  alerta: 'Alerta legislativo',
  media: 'Publicação ou presença em media',
}

/** Nomes dos formatos de artigo na língua da página. */
export const tiposDeArtigo = (t: Textos): Record<string, string> => ({ opiniao: t.artigos.tipoOpiniao, alerta: t.artigos.tipoAlerta, media: t.artigos.tipoMedia })

/** Artigos & Publicações publicados e visíveis, do mais recente para o mais antigo. */
export const getArtigos = cache(async () => {
  if (!(await siteTem('artigos'))) return []
  const payload = await getCMS()
  const res = await payload.find({
    collection: 'artigos',
    where: soVisiveis,
    sort: ['-publicadoEm', '-createdAt'],
    depth: 1,
    limit: 200,
    ...(await leitura()),
  })
  // A data é por língua (vazia, vale a do PT), mas a base de dados ordena só pela da língua
  // pedida: ordena-se aqui, com as datas já lidas com o recurso ao português.
  return ordenarPorData(res.docs)
})

/** Do mais recente para o mais antigo: data de publicação, depois data de criação. */
export function ordenarPorData<T extends { publicadoEm?: string | null; createdAt: string }>(docs: T[]): T[] {
  const t = (d?: string | null) => (d ? Date.parse(d) || 0 : 0)
  return [...docs].sort((a, b) => t(b.publicadoEm) - t(a.publicadoEm) || t(b.createdAt) - t(a.createdAt))
}

export async function getArtigo(slug: string) {
  if (!(await siteTem('artigos'))) return null
  return porSlug('artigos', slug, 1, soVisiveis)
}

/** Destino de um artigo: a página no site ou, se for "Noutro site", a publicação original. */
export function destinoArtigo(a: { slug?: string | null; formato?: string | null; linkExterno?: string | null }): { href: string; externo: boolean } {
  return a.formato === 'externo' && a.linkExterno ? { href: a.linkExterno, externo: true } : { href: `/artigos/${a.slug}`, externo: false }
}

/** "2026-10-28T..." → "28 de outubro de 2026" (hora de Lisboa). */
export function dataPT(iso?: string | null): string | null {
  if (!iso) return null
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? null : d.toLocaleDateString('pt-PT', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Lisbon' })
}

export async function getArea(slug: string) {
  return porSlug('areas', slug, 2, soVisiveis)
}
