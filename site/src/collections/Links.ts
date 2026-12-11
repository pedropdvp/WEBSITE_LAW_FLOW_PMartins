import { APIError, type CollectionBeforeChangeHook, type CollectionConfig, type Endpoint, type PayloadRequest } from 'payload'

import { plataformaDe, podeUsarModulo, utilizadorDe } from '@/access/modulos'
import { isSocio, isStaff, socioOnly, visibleOrStaff } from '@/access/roles'
import { ordemField, visivelField } from '@/fields/common'
import { caminhoDe, destinoDe, type EntradaMenu, MENUS, mesmoDestino, temDestinoPT, temMenu, textoNaLingua } from '@/lib/menu-site'
import { limiteMenuTopoPara } from '@/lib/modulos'
import { ehAgendamento, ORDEM_AGENDAMENTO_MENU } from '@/lib/paginas-fixas'

/** Sítios do site onde um link pode aparecer; um link pode estar em vários. */
export const LOCAIS_LINKS = [
  { label: 'Menu do topo', value: 'menu-topo' },
  { label: 'Menu do rodapé', value: 'menu-rodape' },
  { label: 'Rodapé: informação legal', value: 'rodape-legal' },
  { label: 'Rodapé: redes sociais', value: 'redes-sociais' },
  { label: 'Botão do topo ("Marcar consulta")', value: 'botao-topo' },
  { label: 'Botões do destaque (Início)', value: 'botoes-destaque' },
  { label: 'Botões da página "não encontrada" (404)', value: 'botoes-404' },
] as const

export type LocalLink = (typeof LOCAIS_LINKS)[number]['value']


/** Caminho do site (/equipa), endereço https, email (mailto:) ou telefone (tel:). */
function endereco(v: unknown): true | string {
  return typeof v === 'string' && /^(\/(?!\/)\S*|https:\/\/\S+|mailto:\S+|tel:\+?[\d ]+)$/.test(v.trim())
    ? true
    : 'Use um caminho do site (/equipa), um endereço https://, mailto: ou tel:.'
}

/**
 * As entradas dos menus do topo e do rodapé editam-se só em Menus (quadro
 * "Menu do site"), que grava com context.menuDoSite. Aqui, em Links, ficam os
 * links legais do rodapé e os botões. O seed (sem utilizador) não é travado.
 */
const soPeloQuadroDoMenu: CollectionBeforeChangeHook = ({ context, data, originalDoc, req }) => {
  // A tradução automática só escreve o rótulo na outra língua (nunca o destino nem os locais).
  if (!req.user || context?.menuDoSite || context?.traducaoAutomatica) return data
  if (temMenu(data.locais as string[]) || temMenu(originalDoc?.locais as string[])) {
    throw new APIError('As entradas do menu do topo e do rodapé editam-se em Menus, no quadro «Menu do site» de cada página.', 400)
  }
  return data
}

/**
 * Máximo de entradas visíveis no menu do topo: o do plano do cliente
 * (Plataforma > Plano e funcionalidades; 5 no Básico, 10 no Profissional). O
 * Administrador da plataforma não tem limite, nem quem ele autorizar em
 * Utilizadores > Acessos. O Agendamento conta quando a página está visível (é
 * ela que o mostra ou esconde).
 */
const limiteMenuTopo: CollectionBeforeChangeHook = async ({ data, originalDoc, req }) => {
  const locais = (data.locais ?? originalDoc?.locais ?? []) as string[]
  const visivel = (data.visivel ?? originalDoc?.visivel) !== false
  // Sem utilizador (seed, migrações): sem limite.
  if (!req.user || !visivel || !locais.includes('menu-topo')) return data
  const maximo = limiteMenuTopoPara(utilizadorDe(req.user), await plataformaDe(req))
  if (maximo === null) return data
  const [agendamentoVisivel, todos] = await Promise.all([
    req.payload.count({
      collection: 'paginas',
      where: { and: [{ slug: { equals: 'agendamento' } }, { visivel: { not_equals: false } }, { _status: { equals: 'published' } }] },
      // Pelo slug português (noutra língua é traduzido); sem req, para não mudar a língua do pedido.
      locale: 'pt',
      overrideAccess: true,
    }),
    // Em todas as línguas: o destino é traduzível e há entradas gravadas só noutra língua.
    req.payload.find({ collection: 'links', depth: 0, limit: 500, pagination: false, overrideAccess: true, locale: 'all' }),
  ])
  const outros = todos.docs.filter(
    (l) => l.id !== originalDoc?.id && l.visivel !== false && (l.locais ?? []).includes('menu-topo') && !ehAgendamento(destinoDe(l.endereco)),
  )
  const agendamentoNoTopo =
    agendamentoVisivel.totalDocs > 0 &&
    !ehAgendamento(destinoDe(data.endereco ?? originalDoc?.endereco)) &&
    (todos.docs.find((l) => ehAgendamento(destinoDe(l.endereco)) && temMenu(l.locais))?.locais ?? ['menu-topo']).includes('menu-topo')
  if (outros.length + (agendamentoNoTopo ? 1 : 0) >= maximo) {
    throw new APIError(
      `O menu do topo já tem ${maximo} entradas visíveis, o máximo do plano. Esconda uma antes de mostrar outra, ou peça ao Administrador da plataforma para aumentar o limite.`,
      400,
    )
  }
  return data
}

const posicao = (l: { ordem?: number | null }) => l.ordem ?? 100

type LinkTodas = { id: number | string; endereco?: unknown; rotulo?: unknown; ordem?: number | null; visivel?: boolean | null; locais?: string[] | null }

/**
 * Os links de menu em todas as línguas (o destino é traduzível, mas o de uma
 * entrada de menu é o mesmo em todas). Lê-se sem `req`: com ele e outro
 * `locale`, o Payload mudava a língua do resto do pedido.
 */
async function linksDeMenu(payload: PayloadRequest['payload']): Promise<LinkTodas[]> {
  const { docs } = await payload.find({ collection: 'links', depth: 0, limit: 500, pagination: false, locale: 'all', overrideAccess: true, sort: 'id' })
  return (docs as unknown as LinkTodas[]).filter((l) => temMenu(l.locais))
}

/** A entrada de um destino: a que tem destino em português primeiro; as outras com o mesmo destino são duplicados. */
const entradaDe = (links: LinkTodas[], destino: string) =>
  [...links].sort((a, b) => Number(temDestinoPT(b.endereco)) - Number(temDestinoPT(a.endereco))).find((l) => mesmoDestino(destinoDe(l.endereco), destino))

/** A página Agendamento pelo slug português (noutra língua o slug é traduzido: «booking»…). */
async function paginaAgendamento(payload: PayloadRequest['payload'], locale: string) {
  const { docs } = await payload.find({
    collection: 'paginas',
    where: { slug: { equals: 'agendamento' } },
    select: { titulo: true, visivel: true, _status: true },
    depth: 0,
    limit: 1,
    locale: 'pt',
    overrideAccess: true,
  })
  const pt = docs[0] as { id: number | string; titulo?: string | null; visivel?: boolean | null; _status?: string | null } | undefined
  if (!pt) return null
  if (locale === 'pt') return pt
  const naLingua = (await payload
    .findByID({ collection: 'paginas', id: pt.id, locale: locale as 'pt', depth: 0, overrideAccess: true, select: { titulo: true } })
    .catch(() => null)) as { titulo?: string | null } | null
  return { ...pt, titulo: naLingua?.titulo || pt.titulo }
}

/** Quadro "Menu do site": lê a entrada de um destino e a ordem atual do menu do topo. */
const lerMenu: Endpoint = {
  path: '/menu',
  method: 'get',
  handler: async (req) => {
    if (!isStaff(req.user)) return Response.json({ mensagem: 'Sem acesso.' }, { status: 403 })
    const url = new URL(req.url ?? '', 'http://localhost')
    const destino = url.searchParams.get('destino') ?? ''
    const locale = url.searchParams.get('locale') || 'pt'
    const [links, paginaAg] = await Promise.all([linksDeMenu(req.payload), paginaAgendamento(req.payload, locale)])
    const doAgendamento = entradaDe(links, '/agendamento')
    const agVisivel = Boolean(paginaAg && paginaAg._status === 'published' && paginaAg.visivel !== false)
    // Cada entrada com o id do registo, para se poder apagar (incluindo as duplicadas e as sem texto em PT).
    const linhas: { id: number | string | null; rotulo: string; destino: string; ordem: number; visivel: boolean; topo: boolean; semPT: boolean }[] = links
      .filter((l) => l !== doAgendamento)
      .map((l) => ({
        id: l.id,
        rotulo: textoNaLingua(l.rotulo, locale),
        destino: caminhoDe(destinoDe(l.endereco)),
        ordem: posicao(l),
        visivel: l.visivel !== false,
        topo: (l.locais ?? []).includes('menu-topo'),
        semPT: !temDestinoPT(l.endereco),
      }))
    if (paginaAg) {
      linhas.push({
        id: doAgendamento?.id ?? null,
        rotulo: (doAgendamento && textoNaLingua(doAgendamento.rotulo, locale)) || paginaAg.titulo || 'Agendamento',
        destino: '/agendamento',
        ordem: doAgendamento ? posicao(doAgendamento) : ORDEM_AGENDAMENTO_MENU,
        visivel: agVisivel,
        topo: doAgendamento ? (doAgendamento.locais ?? []).includes('menu-topo') : true,
        semPT: Boolean(doAgendamento && !temDestinoPT(doAgendamento.endereco)),
      })
    }
    const ehAg = ehAgendamento(destino)
    const l = entradaDe(links, destino)
    const entrada: EntradaMenu | null = l
      ? { rotulo: textoNaLingua(l.rotulo, locale), visivel: ehAg ? agVisivel : l.visivel !== false, topo: (l.locais ?? []).includes('menu-topo'), rodape: (l.locais ?? []).includes('menu-rodape'), ordem: posicao(l) }
      : ehAg && paginaAg
        ? { rotulo: paginaAg.titulo ?? '', visivel: agVisivel, topo: true, rodape: true, ordem: ORDEM_AGENDAMENTO_MENU }
        : null
    return Response.json({
      entrada,
      // Todas as entradas visíveis do menu do topo, e também as duplicadas ou sem texto em PT (para as apagar).
      menuTopo: linhas.filter((x) => x.topo && (x.visivel || x.semPT)).sort((a, b) => a.ordem - b.ordem),
      podeEditar: isSocio(req.user),
      agendamento: ehAg,
    })
  },
}

/** Só o Sócio, com uma funcionalidade de Menus, altera os menus do site. */
async function podeAlterarMenus(req: PayloadRequest): Promise<Response | null> {
  if (!isSocio(req.user)) return Response.json({ mensagem: 'Só o Sócio altera os menus do site.' }, { status: 403 })
  // O quadro está nas páginas de Menus: é preciso ter uma dessas funcionalidades.
  const usaMenus = await Promise.all((['menus', 'equipa', 'areas', 'artigos', 'agendamento'] as const).map((m) => podeUsarModulo(req, m)))
  if (!usaMenus.some(Boolean)) {
    return Response.json({ mensagem: 'Não tem acesso aos Menus. Peça-o ao Administrador da plataforma.' }, { status: 403 })
  }
  return null
}

/** Quadro "Menu do site": grava a entrada de um destino (só o Sócio). */
const gravarMenu: Endpoint = {
  path: '/menu',
  method: 'post',
  handler: async (req) => {
    const semAcesso = await podeAlterarMenus(req)
    if (semAcesso) return semAcesso
    const b = (await req.json?.().catch(() => null)) as (Partial<EntradaMenu> & { destino?: string; locale?: string }) | null
    const destino = caminhoDe(b?.destino)
    const rotulo = typeof b?.rotulo === 'string' ? b.rotulo.trim() : ''
    const ordem = Number(b?.ordem)
    if (!destino.startsWith('/') || endereco(destino) !== true) return Response.json({ mensagem: 'Destino inválido.' }, { status: 400 })
    if (!rotulo) return Response.json({ mensagem: 'Escreva o texto que aparece no menu.' }, { status: 400 })
    if (!Number.isFinite(ordem)) return Response.json({ mensagem: 'A ordem tem de ser um número.' }, { status: 400 })
    if (!b?.topo && !b?.rodape) return Response.json({ mensagem: 'Escolha pelo menos um menu (topo ou rodapé).' }, { status: 400 })
    const locale = (b?.locale || 'pt') as 'pt'
    const ehAg = ehAgendamento(destino)
    const menus = [...(b.topo ? ['menu-topo'] : []), ...(b.rodape ? ['menu-rodape'] : [])] as ('menu-topo' | 'menu-rodape')[]
    // A entrada existente, em qualquer língua: antes, uma gravação noutra língua não a encontrava e criava outra.
    const atual = entradaDe(await linksDeMenu(req.payload), destino)
    // O Agendamento mostra-se ou esconde-se pela página (interruptor "Visível no site").
    const visivel = ehAg ? true : b.visivel !== false
    const comum = { rotulo, ordem, visivel }
    // Já se verificou acima: Sócio com uma funcionalidade de Menus. Não precisa de "Links".
    // Os hooks (limite do menu do topo) correm na mesma, com este utilizador.
    const opcoes = { overrideAccess: true, user: req.user, context: { menuDoSite: true }, req }
    try {
      if (atual) {
        const outros = (atual.locais ?? []).filter((x) => !MENUS.includes(x))
        await req.payload.update({ collection: 'links', id: atual.id, data: { ...comum, locais: [...outros, ...menus] as LocalLink[] }, locale, ...opcoes })
        // Entrada gravada só noutra língua (antes da correção): o destino fica também em português.
        if (!temDestinoPT(atual.endereco)) {
          await req.payload.update({ collection: 'links', id: atual.id, data: { endereco: destino }, locale: 'pt', ...opcoes })
        }
      } else if (locale === 'pt') {
        await req.payload.create({ collection: 'links', data: { ...comum, endereco: destino, locais: menus }, locale: 'pt', ...opcoes })
      } else {
        // Nova entrada a partir de outra língua: o destino e um texto em português (o título da página) ficam
        // gravados primeiro, para a entrada existir em todas as línguas; depois, o texto desta língua.
        const tituloPT = await tituloPortugues(req.payload, destino)
        const criado = await req.payload.create({
          collection: 'links',
          data: { ...comum, rotulo: tituloPT || rotulo, endereco: destino, locais: menus },
          locale: 'pt',
          ...opcoes,
        })
        await req.payload.update({ collection: 'links', id: criado.id, data: { rotulo }, locale, ...opcoes })
      }
    } catch (e) {
      return Response.json({ mensagem: e instanceof Error ? e.message : 'Não foi possível gravar.' }, { status: 400 })
    }
    return Response.json({ mensagem: 'Menu do site atualizado.' })
  },
}

/** Título português da página de um destino (/sobre-nos → «Sobre Nós»), para o texto em PT de uma entrada nova. */
async function tituloPortugues(payload: PayloadRequest['payload'], destino: string): Promise<string> {
  const slug = destino.replace(/^\//, '')
  if (!slug) return 'Início'
  const { docs } = await payload.find({ collection: 'paginas', where: { slug: { equals: slug } }, select: { titulo: true }, depth: 0, limit: 1, locale: 'pt', overrideAccess: true })
  return (docs[0] as { titulo?: string | null } | undefined)?.titulo ?? ''
}

/**
 * Quadro "Menu do site": apaga uma entrada (só o Sócio). Tira-a dos menus do topo e do rodapé; se o
 * registo não estiver em mais nenhum sítio (rodapé legal, botões…), elimina-o. A do Agendamento volta
 * ao lugar de sempre (posição 50, nos dois menus, com o título da página).
 */
const apagarMenu: Endpoint = {
  path: '/menu/apagar',
  method: 'post',
  handler: async (req) => {
    const semAcesso = await podeAlterarMenus(req)
    if (semAcesso) return semAcesso
    const b = (await req.json?.().catch(() => null)) as { id?: number | string } | null
    const link = (await linksDeMenu(req.payload)).find((l) => String(l.id) === String(b?.id))
    if (!link) return Response.json({ mensagem: 'Entrada do menu não encontrada.' }, { status: 404 })
    const outros = (link.locais ?? []).filter((x) => !MENUS.includes(x))
    const opcoes = { overrideAccess: true, user: req.user, context: { menuDoSite: true }, req }
    try {
      if (outros.length) await req.payload.update({ collection: 'links', id: link.id, data: { locais: outros as never }, ...opcoes })
      else await req.payload.delete({ collection: 'links', id: link.id, ...opcoes })
    } catch (e) {
      return Response.json({ mensagem: e instanceof Error ? e.message : 'Não foi possível apagar.' }, { status: 400 })
    }
    return Response.json({ mensagem: ehAgendamento(destinoDe(link.endereco)) ? 'Entrada apagada. O Agendamento volta ao lugar de sempre (posição 50).' : 'Entrada apagada do menu.' })
  },
}

/**
 * Links: os links legais do rodapé (políticas, mapa do site) e os botões do
 * site. As entradas dos menus do topo e do rodapé editam-se em Menus
 * (quadro "Menu do site"); continuam guardadas aqui, mas a lista não as mostra.
 */
export const Links: CollectionConfig = {
  slug: 'links',
  labels: { singular: 'Link', plural: 'Links' },
  admin: {
    group: 'Definições',
    useAsTitle: 'rotulo',
    defaultColumns: ['rotulo', 'visivel', 'endereco', 'locais', 'ordem'],
    description:
      'Os links legais do rodapé e os botões do site (as entradas dos menus do topo e do rodapé editam-se em Menus, no quadro «Menu do site» de cada página; as redes sociais em Definições > Redes Sociais). Para mudar o texto ou o destino, edite o link; para o tirar do site sem o perder, desligue "Visível". A ordem define a posição em cada sítio (menor primeiro).',
    listSearchableFields: ['rotulo', 'endereco'],
    // As entradas dos menus não aparecem nesta lista (editam-se em Menus).
    baseFilter: () => ({ and: [{ locais: { not_in: [...MENUS] } }] }),
    components: {
      // Barra do "Guardar": "Editar Menu" · "Editar página" · Guardar (pedido de 05-11-2026).
      edit: { beforeDocumentControls: ['@/components/admin/ConteudoDoLink#ControlosDoLink'] },
      // O separador "Editar" chama-se "Editar Menu" (aparece nas Versões; na edição fica na barra).
      views: { edit: { default: { tab: { label: 'Editar Menu' } } } },
    },
  },
  defaultSort: 'ordem',
  versions: { maxPerDoc: 30 },
  access: { read: visibleOrStaff, create: socioOnly, update: socioOnly, delete: socioOnly },
  hooks: { beforeChange: [soPeloQuadroDoMenu, limiteMenuTopo] },
  endpoints: [lerMenu, gravarMenu, apagarMenu],
  fields: [
    visivelField,
    ordemField,
    { name: 'rotulo', label: 'Texto', type: 'text', required: true, localized: true },
    {
      name: 'endereco', localized: true,
      label: 'Destino',
      type: 'text',
      required: true,
      admin: {
        description:
          'Caminho do site (/equipa), endereço https:// (abre num novo separador), mailto: ou tel:.',
      },
      validate: endereco,
    },
    {
      // Avisos sobre o conteúdo da página do link; o botão «Editar página» está na barra do "Guardar".
      name: 'conteudoDoLink',
      type: 'ui',
      admin: { components: { Field: '@/components/admin/ConteudoDoLink#ConteudoDoLink' } },
    },
    {
      name: 'locais',
      label: 'Onde aparece',
      type: 'select',
      hasMany: true,
      required: true,
      options: [...LOCAIS_LINKS],
      // As redes sociais têm secção própria (Definições > Redes Sociais) e os menus do topo e do rodapé
      // editam-se em Menus (quadro «Menu do site»): essas opções já não se escolhem aqui.
      // Um valor que o registo já tem continua aceite (é o caso das entradas gravadas pelo quadro).
      filterOptions: ({ options, siblingData }) => {
        const ja = ((siblingData as { locais?: string[] } | undefined)?.locais ?? []) as string[]
        return options.filter((o) => {
          const v = typeof o === 'string' ? o : o.value
          return ja.includes(v) || !['redes-sociais', ...MENUS].includes(v)
        })
      },
    },
    {
      name: 'estilo',
      label: 'Estilo do botão',
      type: 'select',
      defaultValue: 'principal',
      options: [
        { label: 'Principal', value: 'principal' },
        { label: 'Secundário', value: 'secundario' },
      ],
      admin: {
        condition: (data) =>
          (data?.locais ?? []).some((l: string) => l === 'botoes-destaque' || l === 'botoes-404'),
        description: 'Só para os botões do destaque e da página 404.',
      },
    },
  ],
}
