/**
 * SEO: metadados por página (modelo "Título | Escritório Exemplo", canónico, Open
 * Graph) e dados estruturados JSON-LD (schema.org). Tudo vem do back-office;
 * nada é inventado: campos vazios ficam de fora.
 */
import type { Metadata } from 'next'

import type { Advogado, Area, Escritorio } from '@/payload-types'

import { env } from './env'
import { linguaAtual } from './lingua'
import { imagemDoLogotipo, logotipos } from './logotipo'
import { caminhoNaLingua, LANG_HTML, LINGUA_BASE, OG_LOCALE, versaoNaLingua } from './rotas'
import { getGlobals, getLinguasAtivas, getMapaSlugs, mediaURL } from './site-data'

export const SITE = 'Escritório Exemplo'

/**
 * Texto do separador do navegador (Definições › Marca): na página Início, o «Texto do separador» (ou a denominação);
 * nas outras, «Nome da página | sufixo», com o sufixo escolhido (ou o nome por omissão).
 */
export function textosSeparador(marca: { nome?: string | null; tituloSeparador?: string | null; sufixoSeparador?: string | null } | null | undefined) {
  return {
    inicio: marca?.tituloSeparador?.trim() || marca?.nome || SITE,
    sufixo: marca?.sufixoSeparador?.trim() || SITE,
  }
}

/** Endereço absoluto de um caminho do site. */
export const absoluto = (caminho: string) => new URL(caminho, `${env.serverURL}/`).toString()

/** Língua do pedido, slugs traduzidos e línguas que o público vê. */
async function contextoLingua() {
  const [lingua, mapa, ativas] = await Promise.all([linguaAtual(), getMapaSlugs(), getLinguasAtivas()])
  return { lingua, mapa, ativas }
}

/** Endereço absoluto de um caminho interno, na língua da página (/areas-de-pratica/x → https://…/en/practice-areas/x). */
export async function urlNaLingua(): Promise<(caminho: string) => string> {
  const { lingua, mapa } = await contextoLingua()
  return (caminho) => absoluto(caminhoNaLingua(caminho, lingua, mapa))
}

/** Indexar o site? Sim em produção; SITE_INDEXAR=false desliga (pré-produção). */
export const indexavel = () => env.isProduction && process.env.SITE_INDEXAR !== 'false'

/**
 * Metadados de uma página: título com o modelo do layout, descrição, endereço
 * canónico e Open Graph (com a imagem de partilha da Marca, ou a da página).
 *
 * caminho é o caminho interno (/areas-de-pratica/x). O canónico é o endereço na
 * língua da página; hreflang lista as línguas ligadas em que a página já está
 * traduzida, com x-default para o português. Numa língua ainda por traduzir
 * (sem slug traduzido), a página fica fora do índice (noindex).
 */
export async function metadadosPagina({
  titulo,
  descricao,
  caminho,
  imagem,
  tipo = 'website',
}: {
  titulo?: string | null
  descricao?: string | null
  caminho: string
  imagem?: { url: string; width?: number; height?: number; alt?: string } | null
  tipo?: 'website' | 'profile' | 'article'
}): Promise<Metadata> {
  const [{ marca, inicio }, { lingua, mapa, ativas }] = await Promise.all([getGlobals(), contextoLingua()])
  const atual = versaoNaLingua(caminho, lingua, mapa)
  const versoes = ativas.map((l) => ({ l, ...versaoNaLingua(caminho, l, mapa) })).filter((v) => v.traduzida)
  const pt = versoes.find((v) => v.l === LINGUA_BASE)
  const languages: Record<string, string> = Object.fromEntries(versoes.map((v) => [LANG_HTML[v.l], v.href]))
  if (pt) languages['x-default'] = pt.href
  const partilha =
    imagem ?? mediaURL(marca?.imagemPartilha) ?? imagemDoLogotipo(logotipos(inicio, marca?.nome || SITE))
  const separador = textosSeparador(marca)
  const tituloCompleto = titulo ? `${titulo} | ${separador.sufixo}` : separador.inicio
  return {
    ...(titulo ? { title: titulo } : {}),
    ...(descricao ? { description: descricao } : {}),
    alternates: { canonical: atual.href, languages },
    // Só se acrescenta noindex: o layout já desliga a indexação em pré-produção.
    ...(atual.traduzida ? {} : { robots: { index: false, follow: true } }),
    openGraph: {
      type: tipo,
      locale: OG_LOCALE[lingua],
      alternateLocale: versoes.filter((v) => v.l !== lingua).map((v) => OG_LOCALE[v.l]),
      siteName: marca?.nome || SITE,
      url: atual.href,
      title: tituloCompleto,
      ...(descricao ? { description: descricao } : {}),
      ...(partilha ? { images: [{ url: partilha.url, width: partilha.width, height: partilha.height, alt: partilha.alt || marca?.nome || SITE }] } : {}),
    },
  }
}

/** Texto simples de um campo de texto rico (Lexical), para descrições automáticas. */
export function textoSimples(rico: unknown, maximo = 155): string | null {
  const partes: string[] = []
  const visitar = (n: unknown) => {
    if (!n || typeof n !== 'object') return
    const no = n as { text?: unknown; children?: unknown[]; type?: string }
    if (typeof no.text === 'string') partes.push(no.text)
    if (Array.isArray(no.children)) {
      no.children.forEach(visitar)
      if (no.type === 'paragraph' || no.type === 'heading') partes.push(' ')
    }
  }
  visitar((rico as { root?: unknown } | null)?.root)
  const texto = partes.join('').replace(/\s+/g, ' ').trim()
  if (!texto) return null
  if (texto.length <= maximo) return texto
  const corte = texto.slice(0, maximo - 1)
  return `${corte.slice(0, corte.lastIndexOf(' ') > 80 ? corte.lastIndexOf(' ') : corte.length)}…`
}

/* ------------------------------ JSON-LD ------------------------------ */

type No = Record<string, unknown>
const limpo = <T extends No>(o: T): T => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== null && v !== undefined && v !== '' && !(Array.isArray(v) && v.length === 0))) as T

export const ID_ORGANIZACAO = `${env.serverURL}/#organizacao`

export function moradaLD(e: Pick<Escritorio, 'morada' | 'codigoPostal' | 'cidade'>): No {
  return limpo({ '@type': 'PostalAddress', streetAddress: e.morada, postalCode: e.codigoPostal, addressLocality: e.cidade, addressCountry: 'PT' })
}

/** A sociedade (LegalService + Organization) e cada escritório (LegalService). */
export async function organizacaoLD({
  nome,
  logo,
  telefone,
  email,
  redes,
  escritorios,
  areas,
}: {
  nome: string
  logo?: string | null
  telefone?: string | null
  email?: string | null
  redes: string[]
  escritorios: Escritorio[]
  areas: Pick<Area, 'nome'>[]
}): Promise<No> {
  const sede = absoluto('/')
  const [url, lingua] = await Promise.all([urlNaLingua(), linguaAtual()])
  return {
    '@context': 'https://schema.org',
    '@graph': [
      limpo({
        '@type': ['LegalService', 'Organization'],
        '@id': ID_ORGANIZACAO,
        name: nome,
        url: url('/'),
        logo: logo ? absoluto(logo) : null,
        image: logo ? absoluto(logo) : null,
        telephone: telefone,
        email,
        sameAs: redes.filter((r) => r.startsWith('https://')),
        areaServed: { '@type': 'Country', name: 'Portugal' },
        knowsAbout: areas.map((a) => a.nome),
        department: escritorios.map((e) => ({ '@id': `${sede}#escritorio-${e.slug}` })),
      }),
      ...escritorios.map((e) =>
        limpo({
          '@type': 'LegalService',
          '@id': `${sede}#escritorio-${e.slug}`,
          name: `${nome} · ${e.nome}`,
          url: url('/contactos'),
          parentOrganization: { '@id': ID_ORGANIZACAO },
          address: moradaLD(e),
          telephone: e.telefone,
          email: e.email,
          image: logo ? absoluto(logo) : null,
        }),
      ),
      { '@type': 'WebSite', '@id': `${sede}#site`, url: url('/'), name: nome, inLanguage: LANG_HTML[lingua], publisher: { '@id': ID_ORGANIZACAO } },
    ],
  }
}

export async function pessoaLD(p: Advogado, foto?: string | null): Promise<No> {
  const url = await urlNaLingua()
  const escritorios = (p.escritorios ?? []).flatMap((e) => (typeof e === 'object' && e ? [e] : []))
  const nomesLingua: Record<string, string> = { pt: 'Português', en: 'Inglês', fr: 'Francês', es: 'Espanhol', zh: 'Chinês' }
  return limpo({
    '@context': 'https://schema.org',
    '@type': 'Person',
    // @id igual em todas as línguas (é a mesma pessoa); url na língua da página.
    '@id': `${absoluto(`/equipa/${p.slug}`)}#pessoa`,
    name: p.nome,
    url: url(`/equipa/${p.slug}`),
    jobTitle: p.cargo,
    image: foto ? absoluto(foto) : null,
    worksFor: { '@id': ID_ORGANIZACAO },
    workLocation: escritorios.length ? escritorios.map((e) => limpo({ '@type': 'Place', name: e.nome, address: moradaLD(e) })) : null,
    sameAs: p.linkedin?.startsWith('https://') ? [p.linkedin] : null,
    knowsLanguage: (p.linguas ?? []).map((l) => nomesLingua[l] ?? l),
    knowsAbout: (p.areas ?? []).flatMap((a) => (typeof a === 'object' && a ? [a.nome] : [])),
  })
}

/** Uma área de prática como serviço jurídico e, se tiver, as perguntas frequentes. */
export async function areaLD(a: Area, naFicha = false): Promise<No[]> {
  const url = (await urlNaLingua())(`/areas-de-pratica/${a.slug}`)
  // Na página da área contam as subáreas com «Visível em … / [esta área]»; na lista, as de «Visível em … / Áreas de Prática».
  const subareas = (a.subareas ?? []).filter((s) => (naFicha ? s.visivelNaArea !== false : s.visivel !== false))
  const faq = (a.faq ?? []).filter((q) => q.visivel !== false)
  const servico = limpo({
    '@context': 'https://schema.org',
    '@type': 'Service',
    '@id': `${url}-servico`,
    name: a.nome,
    serviceType: a.nome,
    description: a.frase,
    url,
    provider: { '@id': ID_ORGANIZACAO },
    areaServed: { '@type': 'Country', name: 'Portugal' },
    hasOfferCatalog: subareas.length
      ? {
          '@type': 'OfferCatalog',
          name: a.nome,
          itemListElement: subareas.map((s) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.nome } })),
        }
      : null,
  })
  return faq.length
    ? [
        servico,
        {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          '@id': `${url}-faq`,
          mainEntity: faq.map((q) => ({ '@type': 'Question', name: q.pergunta, acceptedAnswer: { '@type': 'Answer', text: q.resposta } })),
        },
      ]
    : [servico]
}

/** Migalhas de navegação: [['Início', '/'], ['Equipa', '/equipa'], ...]. */
export async function migalhasLD(itens: [string, string][]): Promise<No> {
  const url = await urlNaLingua()
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: itens.map(([nome, caminho], i) => ({ '@type': 'ListItem', position: i + 1, name: nome, item: url(caminho) })),
  }
}

/** Texto do <script type="application/ld+json">, sem permitir fechar o script. */
export const jsonLdTexto = (dados: No | No[]) => JSON.stringify(dados).replace(/</g, '\\u003c')

/** Um artigo (Article), com autor (Person) e a sociedade como editora. */
export async function artigoLD(a: import('@/payload-types').Artigo, imagem?: string | null): Promise<Record<string, unknown>> {
  const autor = typeof a.autor === 'object' && a.autor ? a.autor : null
  const [naLingua, lingua] = await Promise.all([urlNaLingua(), linguaAtual()])
  const url = naLingua(`/artigos/${a.slug}`)
  return limpo({
    '@context': 'https://schema.org',
    '@type': a.tipo === 'alerta' ? 'NewsArticle' : 'Article',
    '@id': `${url}#artigo`,
    headline: a.titulo,
    description: a.resumo,
    url,
    mainEntityOfPage: url,
    inLanguage: LANG_HTML[lingua],
    datePublished: a.publicadoEm,
    dateModified: a.revistoEm || a.updatedAt,
    image: imagem ? absoluto(imagem) : null,
    author: autor ? { '@type': 'Person', '@id': `${absoluto(`/equipa/${autor.slug}`)}#pessoa`, name: autor.nome, url: naLingua(`/equipa/${autor.slug}`) } : null,
    publisher: { '@id': ID_ORGANIZACAO },
    isBasedOn: a.formato === 'externo' && a.linkExterno ? a.linkExterno : null,
    about: (a.areas ?? []).flatMap((x) => (typeof x === 'object' && x ? [{ '@type': 'Thing', name: x.nome }] : [])),
  })
}
