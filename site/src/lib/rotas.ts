/**
 * Endereços do site em cada língua.
 *
 * O português fica na raiz (/equipa/ana-ferreira); as outras línguas têm um
 * prefixo e os segmentos fixos traduzidos (/en/team/ana-ferreira,
 * /en/practice-areas/<slug em inglês>). Por dentro, o site trabalha sempre com
 * o caminho interno: segmentos fixos em português e o slug tal como vem dos
 * dados. O proxy (src/proxy.ts) converte o endereço pedido no caminho interno;
 * as ligações (components/site/Link.tsx) fazem o contrário.
 *
 * Funções puras, sem acesso à base de dados: os slugs traduzidos chegam num
 * mapa (MapaSlugs) construído em lib/lingua.ts.
 */
export const LINGUAS_SITE = ['pt', 'en', 'fr', 'es', 'zh'] as const
export type LinguaSite = (typeof LINGUAS_SITE)[number]
export const LINGUA_BASE = 'pt' as const

/** Línguas com as páginas do site prontas. O chinês está configurado mas desligado (decisão de 24-11-2026). */
export const LINGUAS_IMPLEMENTADAS: readonly LinguaSite[] = ['pt', 'en', 'fr', 'es']

export const ehLingua = (v: unknown): v is LinguaSite => typeof v === 'string' && (LINGUAS_SITE as readonly string[]).includes(v)

/** Atributo lang do HTML e hreflang. */
export const LANG_HTML: Record<LinguaSite, string> = { pt: 'pt-PT', en: 'en', fr: 'fr', es: 'es', zh: 'zh' }

/** Segmentos fixos (pastas de app/(frontend)) e a sua tradução. O chinês fica com os segmentos em inglês. */
export const SEGMENTOS: Record<string, Record<Exclude<LinguaSite, 'pt'>, string>> = {
  equipa: { en: 'team', fr: 'equipe', es: 'equipo', zh: 'team' },
  'areas-de-pratica': { en: 'practice-areas', fr: 'domaines-d-expertise', es: 'areas-de-practica', zh: 'practice-areas' },
  artigos: { en: 'articles', fr: 'articles', es: 'articulos', zh: 'articles' },
  contactos: { en: 'contact', fr: 'contact', es: 'contacto', zh: 'contact' },
  agendamento: { en: 'book', fr: 'rendez-vous', es: 'cita', zh: 'book' },
  'mapa-do-site': { en: 'sitemap', fr: 'plan-du-site', es: 'mapa-del-sitio', zh: 'sitemap' },
}

/** Coleção de onde vem o slug, pelo primeiro segmento interno ('' = página na raiz). */
const COLECAO_DO_SLUG: Record<string, keyof MapaSlugs | undefined> = {
  '': 'paginas',
  'areas-de-pratica': 'areas',
  artigos: 'artigos',
  equipa: 'advogados',
}

/** Slugs traduzidos: para cada coleção, qualquer slug (de qualquer língua) → slug em cada língua. */
export type MapaSlugs = {
  paginas?: Record<string, Partial<Record<LinguaSite, string>>>
  areas?: Record<string, Partial<Record<LinguaSite, string>>>
  artigos?: Record<string, Partial<Record<LinguaSite, string>>>
  advogados?: Record<string, Partial<Record<LinguaSite, string>>>
}

/** Caminhos que nunca levam prefixo de língua: back-office, API, autenticação, pré-visualização e ficheiros. */
export function semLingua(caminho: string): boolean {
  return /^\/(admin|api|auth|pre-visualizar|_next|media|brand|fonts)(\/|$)/.test(caminho) || /\.[a-z0-9]{2,5}$/i.test(caminho)
}

const partir = (href: string) => {
  const i = href.search(/[?#]/)
  return i < 0 ? { caminho: href, resto: '' } : { caminho: href.slice(0, i), resto: href.slice(i) }
}

/**
 * Endereço pedido → língua e caminho interno.
 * '/en/practice-areas/immigration' → { lingua: 'en', interno: '/areas-de-pratica/immigration' }
 */
export function lerCaminho(pathname: string): { lingua: LinguaSite; interno: string; prefixoPT: boolean } {
  const partes = pathname.split('/').filter(Boolean)
  const primeiro = partes[0]
  if (!ehLingua(primeiro)) return { lingua: LINGUA_BASE, interno: pathname || '/', prefixoPT: false }
  const lingua = primeiro
  const resto = partes.slice(1)
  if (lingua !== LINGUA_BASE && resto[0]) {
    const pt = Object.keys(SEGMENTOS).find((k) => SEGMENTOS[k][lingua] === resto[0])
    if (pt) resto[0] = pt
  }
  return { lingua, interno: `/${resto.join('/')}`, prefixoPT: lingua === LINGUA_BASE }
}

/**
 * Caminho interno (ou ligação do back-office) → endereço na língua.
 * '/areas-de-pratica/imigracao' + 'en' → '/en/practice-areas/immigration'
 * Endereços externos, mailto:, tel: e caminhos sem língua ficam como estão.
 */
export function caminhoNaLingua(href: string, lingua: LinguaSite, mapa: MapaSlugs = {}): string {
  if (!href.startsWith('/') || href.startsWith('//')) return href
  const { caminho, resto } = partir(href)
  if (semLingua(caminho)) return href
  // Já tem prefixo de língua (ex.: escrito à mão no back-office): converte para a língua pedida.
  const lido = lerCaminho(caminho)
  const partes = lido.interno.split('/').filter(Boolean)

  const colecao = partes.length === 1 && !SEGMENTOS[partes[0]] ? COLECAO_DO_SLUG[''] : partes.length === 2 ? COLECAO_DO_SLUG[partes[0]] : undefined
  const iSlug = partes.length === 1 ? 0 : 1
  if (colecao) {
    const traducoes = mapa[colecao]?.[partes[iSlug]]
    const novo = traducoes?.[lingua] || traducoes?.[LINGUA_BASE]
    if (novo) partes[iSlug] = novo
  }
  if (lingua !== LINGUA_BASE && partes[0] && SEGMENTOS[partes[0]]) partes[0] = SEGMENTOS[partes[0]][lingua]

  const base = partes.length ? `/${partes.join('/')}` : '/'
  if (lingua === LINGUA_BASE) return `${base}${resto}`
  return `/${lingua}${base === '/' ? '' : base}${resto}`
}

/** og:locale de cada língua. */
export const OG_LOCALE: Record<LinguaSite, string> = { pt: 'pt_PT', en: 'en_GB', fr: 'fr_FR', es: 'es_ES', zh: 'zh_CN' }

/**
 * A página (caminho interno) nesta língua: o endereço e se já está traduzida.
 * Páginas, Áreas e Artigos contam como traduzidos quando têm slug nessa língua
 * (gerado do título traduzido ao gravar); as outras páginas (listas, fichas dos
 * advogados, contactos) têm os textos fixos traduzidos e contam sempre.
 */
export function versaoNaLingua(caminho: string, lingua: LinguaSite, mapa: MapaSlugs = {}): { href: string; traduzida: boolean } {
  const href = caminhoNaLingua(caminho, lingua, mapa)
  if (lingua === LINGUA_BASE) return { href, traduzida: true }
  const partes = lerCaminho(partir(caminho).caminho).interno.split('/').filter(Boolean)
  const colecao = partes.length === 1 && !SEGMENTOS[partes[0]] ? COLECAO_DO_SLUG[''] : partes.length === 2 ? COLECAO_DO_SLUG[partes[0]] : undefined
  // As fichas dos advogados contam sempre (o nome é o mesmo em todas as línguas; os textos fixos estão traduzidos).
  if (!colecao || colecao === 'advogados') return { href, traduzida: true }
  const slug = partes[partes.length === 1 ? 0 : 1]
  const traducoes = mapa[colecao]?.[slug]
  // Slug igual ao português (copiado e ainda não traduzido) não conta como tradução.
  return { href, traduzida: Boolean(traducoes?.[lingua]) && traducoes?.[lingua] !== traducoes?.[LINGUA_BASE] }
}
