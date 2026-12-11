import { caminhoNaLingua, LINGUA_BASE } from '@/lib/rotas'
import { absoluto } from '@/lib/seo'
import { getAreas, getArtigos, getEquipa, getEscritorios, getGlobals, getLinguasAtivas, getPaginasVisiveis, getRodape, linksEm } from '@/lib/site-data'

export const dynamic = 'force-dynamic'

/**
 * llms.txt (llmstxt.org): resumo do site em Markdown para assistentes de IA,
 * com ligações para as páginas principais. Só dados publicados no back-office.
 */
export async function GET() {
  const [{ marca, inicio }, areas, equipa, escritorios, rodape, paginas, menu, legais, artigos, ativas] = await Promise.all([
    getGlobals(),
    getAreas(),
    getEquipa(),
    getEscritorios(),
    getRodape(),
    getPaginasVisiveis(),
    linksEm('menu-topo'),
    linksEm('rodape-legal'),
    getArtigos(),
    getLinguasAtivas(),
  ])
  const outras = ativas.filter((x) => x !== LINGUA_BASE)
  const NOMES: Record<string, string> = { en: 'English', fr: 'Français', es: 'Español', zh: '中文' }
  const nome = marca?.nome || 'Escritório Exemplo, Sociedade de Advogados'
  const l = (texto: string, caminho: string, nota?: string | null) => `- [${texto}](${absoluto(caminho)})${nota ? `: ${nota}` : ''}`
  const linhas = [
    `# ${nome}`,
    '',
    `> ${[inicio?.titulo, inicio?.subtitulo].filter(Boolean).join(' ') || 'Sociedade de advogados com escritórios em Lisboa e no Porto.'}`,
    '',
    'Site oficial em português de Portugal. A informação é geral e não substitui aconselhamento jurídico; para marcar uma consulta, use a página de contactos.',
    '',
    '## Contactos',
    ...[rodape?.telefoneGeral && `- Telefone geral: ${rodape.telefoneGeral}`, rodape?.emailGeral && `- Email: ${rodape.emailGeral}`].filter(Boolean),
    ...escritorios.map((e) => `- Escritório de ${e.nome}: ${[e.morada, [e.codigoPostal, e.cidade].filter(Boolean).join(' ')].filter(Boolean).join(', ')}${e.telefone ? `, telefone ${e.telefone}` : ''}`),
    '',
    '## Páginas',
    ...menu.filter((m) => m.link.startsWith('/')).map((m) => l(m.rotulo, m.link)),
    '',
    '## Áreas de prática',
    ...areas.map((a) => l(a.nome ?? '', `/areas-de-pratica/${a.slug}`, a.frase)),
    '',
    '## Equipa',
    ...equipa.map((p) => l(p.nome ?? '', `/equipa/${p.slug}`, p.cargo)),
    '',
    ...(artigos.length ? ['## Artigos & Publicações', ...artigos.slice(0, 30).map((a) => l(a.titulo ?? '', `/artigos/${a.slug}`, a.resumo)), ''] : []),
    ...(outras.length
      ? [
          '## Outras línguas',
          'O site também está disponível nestas línguas; o que ainda não foi traduzido aparece em português, que é a versão de referência.',
          ...outras.map((x) => `- [${NOMES[x] ?? x}](${absoluto(caminhoNaLingua('/', x))})`),
          '',
        ]
      : []),
    '## Opcional',
    ...paginas.filter((p) => !menu.some((m) => m.link === `/${p.slug}`)).map((p) => l(p.titulo ?? p.slug ?? '', `/${p.slug}`)),
    ...legais.filter((x) => x.link.startsWith('/') && !paginas.some((p) => `/${p.slug}` === x.link)).map((x) => l(x.rotulo, x.link)),
    '',
  ]
  return new Response(linhas.join('\n'), { headers: { 'Content-Type': 'text/markdown; charset=utf-8', 'Cache-Control': 'public, max-age=3600' } })
}
