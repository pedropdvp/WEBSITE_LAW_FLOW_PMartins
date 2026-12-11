/**
 * Definições > Links: onde se edita o conteúdo da página para onde um link
 * aponta (ex.: o link "Política de Cookies" → a página Política de Cookies).
 */
export type DestinoBackoffice =
  | { tipo: 'documento'; colecao: 'paginas' | 'advogados' | 'areas' | 'artigos'; slug: string }
  | { tipo: 'global'; slug: 'inicio' | 'pagina-contactos'; rotulo: string }
  | { tipo: 'lista'; colecao: 'advogados' | 'areas'; rotulo: string }
  | { tipo: 'externo' }
  | { tipo: 'automatica'; rotulo: string }
  | null

export function destinoNoBackoffice(endereco: string | null | undefined): DestinoBackoffice {
  const e = (endereco ?? '').trim()
  if (!e) return null
  if (!e.startsWith('/') || e.startsWith('//')) return { tipo: 'externo' }
  const caminho = e.split(/[?#]/)[0].replace(/\/+$/, '') || '/'
  const partes = caminho.split('/').filter(Boolean).map((p) => decodeURIComponent(p))

  if (partes.length === 0) return { tipo: 'global', slug: 'inicio', rotulo: 'Início' }
  const [primeira, segunda] = partes
  if (partes.length === 1) {
    if (primeira === 'contactos') return { tipo: 'global', slug: 'pagina-contactos', rotulo: 'Contactos' }
    if (primeira === 'equipa') return { tipo: 'lista', colecao: 'advogados', rotulo: 'Equipa' }
    if (primeira === 'areas-de-pratica') return { tipo: 'lista', colecao: 'areas', rotulo: 'Áreas de prática' }
    if (primeira === 'mapa-do-site') return { tipo: 'automatica', rotulo: 'Mapa do site' }
    // Páginas por blocos (políticas, Sobre Nós, Agendamento, Honorários…) e a página "artigos".
    return { tipo: 'documento', colecao: 'paginas', slug: primeira }
  }
  if (partes.length === 2) {
    if (primeira === 'equipa') return { tipo: 'documento', colecao: 'advogados', slug: segunda }
    if (primeira === 'areas-de-pratica') return { tipo: 'documento', colecao: 'areas', slug: segunda }
    if (primeira === 'artigos') return { tipo: 'documento', colecao: 'artigos', slug: segunda }
  }
  return null
}
