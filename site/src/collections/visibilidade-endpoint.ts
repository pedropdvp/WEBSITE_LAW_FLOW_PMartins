import type { Endpoint, PayloadRequest } from 'payload'

import { podeUsarModulo } from '@/access/modulos'
import { isSocio, isStaff } from '@/access/roles'
import { caminhoDe, temMenu } from '@/lib/menu-site'
import { ALVOS_VISIBILIDADE, type AlvoVisibilidade, ehAlvoVisibilidade } from '@/lib/visibilidade-alvos'

/**
 * «Visível no site» que muda logo (InterruptorVisivel.tsx), nas listas do
 * back-office e no Início (pedido de 10-11-2026):
 *
 * - página (Agendamento, Equipa, Áreas de prática, Artigos): «Visível» da
 *   página da secção, publicado logo;
 * - link (Início): «Visível» da entrada nos menus do topo e do rodapé;
 * - redes: o bloco «Redes sociais» do rodapé (guardado em Rodapé e contactos).
 *
 * GET devolve o estado; POST muda-o. Só o Sócio muda, e só com a funcionalidade.
 */
const responder = (status: number, corpo: Record<string, unknown>) => Response.json(corpo, { status })

async function paginaDe(req: PayloadRequest, slug: string) {
  const { docs } = await req.payload.find({ collection: 'paginas', where: { slug: { equals: slug } }, depth: 0, limit: 1, overrideAccess: true, req })
  return docs[0] ?? null
}

async function linksDe(req: PayloadRequest, destino: string) {
  const { docs } = await req.payload.find({ collection: 'links', depth: 0, limit: 200, pagination: false, overrideAccess: true, req })
  return docs.filter((l) => caminhoDe(l.endereco) === destino && temMenu(l.locais as string[]))
}

async function estado(req: PayloadRequest, alvo: AlvoVisibilidade): Promise<{ visivel: boolean; existe: boolean }> {
  const a = ALVOS_VISIBILIDADE[alvo]
  if (a.tipo === 'pagina') {
    const p = await paginaDe(req, a.slug)
    if (!p) return { visivel: true, existe: false }
    // O Agendamento só aparece publicado (é a página que o põe nos menus).
    return { visivel: alvo === 'agendamento' ? p._status === 'published' && p.visivel !== false : p.visivel !== false, existe: true }
  }
  if (a.tipo === 'link') {
    const ls = await linksDe(req, a.destino)
    return { visivel: ls.some((l) => l.visivel !== false), existe: ls.length > 0 }
  }
  const r = (await req.payload.findGlobal({ slug: 'rodape', depth: 0, overrideAccess: true, req })) as { redesVisiveis?: boolean | null }
  return { visivel: r.redesVisiveis !== false, existe: true }
}

const alvoDoPedido = (req: PayloadRequest): AlvoVisibilidade | null => {
  const v = new URL(req.url ?? 'http://x').searchParams.get('alvo')
  return ehAlvoVisibilidade(v) ? v : null
}

export const lerVisibilidade: Endpoint = {
  path: '/visibilidade',
  method: 'get',
  handler: async (req) => {
    if (!isStaff(req.user)) return responder(403, { mensagem: 'Sem acesso.' })
    const alvo = alvoDoPedido(req)
    if (!alvo) return responder(400, { mensagem: 'Pedido inválido.' })
    const { visivel, existe } = await estado(req, alvo)
    const podeMudar = isSocio(req.user) && existe && (await podeUsarModulo(req, ALVOS_VISIBILIDADE[alvo].modulo))
    const nota = existe ? null : alvo === 'inicio' ? 'O Início ainda não tem entrada nos menus: crie-a no quadro do menu, mais abaixo.' : 'A página desta secção ainda não existe: crie-a no botão mais abaixo para a poder esconder.'
    return responder(200, { visivel, podeMudar, nota })
  },
}

export const mudarVisibilidade: Endpoint = {
  path: '/visibilidade',
  method: 'post',
  handler: async (req) => {
    if (!isSocio(req.user)) return responder(403, { mensagem: 'Só o Sócio muda a visibilidade no site.' })
    const corpo = (await req.json?.().catch(() => null)) as { alvo?: unknown; visivel?: unknown } | null
    if (!ehAlvoVisibilidade(corpo?.alvo) || typeof corpo?.visivel !== 'boolean') return responder(400, { mensagem: 'Pedido inválido.' })
    const alvo = corpo.alvo
    const visivel = corpo.visivel
    const a = ALVOS_VISIBILIDADE[alvo]
    if (!(await podeUsarModulo(req, a.modulo))) return responder(403, { mensagem: 'Não tem acesso a esta funcionalidade. Peça-o ao Administrador da plataforma.' })

    if (a.tipo === 'pagina') {
      const pagina = await paginaDe(req, a.slug)
      if (!pagina) return responder(404, { mensagem: 'A página desta secção ainda não existe.' })
      const ultima = await req.payload.findVersions({
        collection: 'paginas',
        where: { and: [{ parent: { equals: pagina.id } }, { latest: { equals: true } }] },
        depth: 0,
        limit: 1,
        overrideAccess: true,
        req,
      })
      if (ultima.docs[0]?.version?._status === 'draft' && pagina._status === 'published') {
        return responder(409, { mensagem: 'Esta página tem um rascunho por aprovar (Definições > Rascunhos). Aprove-o ou rejeite-o e volte a tentar.' })
      }
      await req.payload.update({ collection: 'paginas', id: pagina.id, data: { visivel, _status: 'published' }, draft: false, overrideAccess: false, user: req.user, req })
    } else if (a.tipo === 'link') {
      const ls = await linksDe(req, a.destino)
      if (!ls.length) return responder(404, { mensagem: 'O Início ainda não tem entrada nos menus.' })
      for (const l of ls) {
        await req.payload.update({ collection: 'links', id: l.id, data: { visivel }, overrideAccess: false, user: req.user, req, context: { menuDoSite: true } })
      }
    } else {
      await req.payload.updateGlobal({ slug: 'rodape', data: { redesVisiveis: visivel }, overrideAccess: false, user: req.user, req })
    }
    return responder(200, { mensagem: visivel ? 'Visível no site.' : 'Escondido do site.' })
  },
}
