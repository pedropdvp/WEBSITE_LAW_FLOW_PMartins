import type { Payload, SanitizedPermissions } from 'payload'

import { PAGINAS_FIXAS } from '@/lib/paginas-fixas'

export type Atalho = { slug: string; rotulo: string; href: string }

/**
 * Botões de Menus que abrem diretamente uma página fixa (Sobre Nós,
 * Agendamentos, Política de Cookies, Política de Privacidade). Só para quem
 * pode ler Páginas; uma página que não exista não tem botão.
 */
export async function atalhosConteudos(payload: Payload, permissions: SanitizedPermissions | undefined): Promise<Atalho[]> {
  if (!permissions?.collections?.paginas?.read) return []
  const comBotao = PAGINAS_FIXAS.filter((p) => p.botao)
  const { docs } = await payload.find({
    collection: 'paginas',
    where: { slug: { in: comBotao.map((p) => p.slug) } },
    select: { slug: true },
    depth: 0,
    draft: true,
    pagination: false,
    overrideAccess: true,
  })
  const admin = payload.config.routes.admin
  return comBotao.flatMap((p) => {
    const doc = docs.find((d) => d.slug === p.slug)
    return doc ? [{ slug: `pagina-${p.slug}`, rotulo: p.rotulo, href: `${admin}/collections/paginas/${doc.id}` }] : []
  })
}
