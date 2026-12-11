import { draftMode } from 'next/headers'
import { redirect } from 'next/navigation'

import { isStaff } from '@/access/roles'
import { caminhoSeguro } from '@/lib/caminho'
import { caminhoNaLingua, ehLingua, LINGUA_BASE } from '@/lib/rotas'
import { cabecalhosLeitura, getCMS } from '@/lib/site-data'

/** Onde fica no site cada coleção com pré-visualização (caminho interno). */
const PREFIXOS = { paginas: '/', advogados: '/equipa/', areas: '/areas-de-pratica/', artigos: '/artigos/' } as const

/**
 * Entrada da pré-visualização em direto do back-office: liga o modo rascunho
 * (só para quem tem sessão da equipa) e abre a página pedida. A partir daí o
 * site mostra os rascunhos e atualiza-se a cada gravação no back-office.
 */
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams
  let caminho = caminhoSeguro(params.get('caminho'))
  const pedida = params.get('lingua')
  const lingua = ehLingua(pedida) ? pedida : LINGUA_BASE
  const payload = await getCMS()
  const { user } = await payload.auth({ headers: await cabecalhosLeitura() })
  if (!isStaff(user)) return new Response('Pré-visualização só para a equipa com sessão iniciada no back-office.', { status: 403 })
  // Slug na língua (ou o português, se ainda não estiver traduzido), lido do rascunho.
  const colecao = params.get('colecao')
  const id = params.get('id')
  if (colecao && id && colecao in PREFIXOS) {
    const doc = await payload
      .findByID({ collection: colecao as keyof typeof PREFIXOS, id, locale: lingua, fallbackLocale: LINGUA_BASE, draft: true, depth: 0, user, overrideAccess: false })
      .catch(() => null)
    const slug = (doc as { slug?: string | null } | null)?.slug
    if (slug) caminho = `${PREFIXOS[colecao as keyof typeof PREFIXOS]}${slug}`
  }
  ;(await draftMode()).enable()
  redirect(caminhoNaLingua(caminho, lingua))
}
