import { APIError, type Block, type CollectionBeforeChangeHook, type CollectionConfig, type PayloadRequest } from 'payload'

import type { Access, Where } from 'payload'

import { adminOnly, hasPerfil, isAdmin, isStaff, publishedOrStaff } from '@/access/roles'
import { onlySocioPublishes } from '@/access/workflow'
import { avisoRascunho, caixa, CAMPO_COR, distancia, distancias, fundoDaPagina, seoField, slugField, soImagens, visivelLinha, visivelNoSite } from '@/fields/common'
import { listaPorLingua, naoTraduzir } from '@/fields/localizacao'
import { AA_TEXT, contrastRatio, HEX } from '@/lib/contrast'
import { FORA_DA_LISTA_PAGINAS, SLUGS_FIXOS } from '@/lib/paginas-fixas'

import { lerVisibilidade, mudarVisibilidade } from './visibilidade-endpoint'

/**
 * Cor própria de um bloco de texto, uma por modo: nenhuma cor tem contraste AA
 * com o fundo claro e o escuro ao mesmo tempo. Cada uma é validada contra o
 * fundo do seu modo, lido do Tema; vazia, o modo usa a cor do tema.
 */
function corDoTexto(modo: 'claro' | 'escuro') {
  return async (value: unknown, { req }: { req: PayloadRequest }): Promise<true | string> => {
    if (!value) return true
    if (typeof value !== 'string' || !HEX.test(value))
      return 'Use o formato #rrggbb ou escolha na paleta.'
    const tema = await req.payload
      .findGlobal({ slug: 'tema', depth: 0, overrideAccess: true, req })
      .catch(() => null)
    const fundo = tema?.[modo]?.fundo || (modo === 'claro' ? '#f8f9fa' : '#0d1624')
    const r = contrastRatio(value, fundo)
    return r >= AA_TEXT
      ? true
      : `Contraste insuficiente com o fundo do modo ${modo} (${fundo}): ${r.toFixed(2)}:1, mínimo ${AA_TEXT}:1 (WCAG AA).`
  }
}

/** Em cada bloco: a distância até ao bloco seguinte (atual: 16 px, o intervalo entre blocos). */
const distanciaSeguinte = distancia('distanciaSeguinte', 'Distância para o bloco seguinte', 16)

/* Blocos com variantes fechadas: o editor muda o conteúdo, o design mantém-se. */

const Texto: Block = {
  slug: 'texto',
  labels: { singular: 'Bloco de texto', plural: 'Blocos de texto' },
  fields: [
    visivelLinha,
    distanciaSeguinte,
    { name: 'titulo', label: 'Título', type: 'text', localized: true },
    {
      type: 'row',
      fields: [
        {
          name: 'fonte',
          label: 'Fonte',
          type: 'select',
          defaultValue: 'sans',
          options: [
            { label: 'Work Sans (sem serifa, padrão)', value: 'sans' },
            { label: 'Source Serif 4 (com serifa)', value: 'serif' },
            { label: 'Monoespaçada (monospace)', value: 'mono' },
          ],
          admin: { width: '25%' },
        },
        {
          name: 'tamanho',
          label: 'Tamanho da fonte',
          type: 'select',
          defaultValue: 'normal',
          options: [
            { label: 'Pequeno (14 px)', value: 'pequeno' },
            { label: 'Normal (16 px)', value: 'normal' },
            { label: 'Médio / Destaque (18 px)', value: 'medio' },
            { label: 'Grande (20 px)', value: 'grande' },
            { label: 'Muito grande (24 px)', value: 'muito-grande' },
          ],
          admin: { width: '25%' },
        },
        {
          name: 'alinhamento',
          label: 'Alinhamento',
          type: 'select',
          defaultValue: 'justificado',
          options: [
            { label: 'Justificado (padrão)', value: 'justificado' },
            { label: 'À esquerda', value: 'esquerda' },
            { label: 'Centrado', value: 'centro' },
            { label: 'À direita', value: 'direita' },
          ],
          admin: { width: '25%' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        naoTraduzir({
          name: 'cor',
          label: 'Cor do texto (modo claro)',
          type: 'text',
          admin: {
            components: { Field: CAMPO_COR },
            description: 'Vazio = cor do tema. Tem de ter contraste AA com o fundo claro.',
          },
          validate: corDoTexto('claro'),
        }),
        naoTraduzir({
          name: 'corEscuro',
          label: 'Cor do texto (modo escuro)',
          type: 'text',
          admin: {
            components: { Field: CAMPO_COR },
            description: 'Vazio = cor do tema. Tem de ter contraste AA com o fundo escuro.',
          },
          validate: corDoTexto('escuro'),
        }),
      ],
    },
    {
      name: 'corpo',
      label: 'Corpo do texto',
      type: 'richText',
      localized: true,
      admin: {
        description:
          'Selecione palavras ou use o teclado (Ctrl+B para negrito/bold, Ctrl+I para itálico) para destacar termos dentro do bloco.',
      },
    },
  ],
}

const Imagem: Block = {
  slug: 'imagem',
  labels: { singular: 'Imagem', plural: 'Imagens' },
  fields: [
    visivelLinha,
    distanciaSeguinte,
    {
      name: 'imagem', localized: true,
      type: 'upload',
      relationTo: 'media',
      filterOptions: soImagens,
      required: true,
    },
    { name: 'legenda', type: 'text', localized: true },
  ],
}

const Chamada: Block = {
  slug: 'chamada',
  labels: { singular: 'Chamada para ação', plural: 'Chamadas para ação' },
  fields: [
    visivelLinha,
    distanciaSeguinte,
    { name: 'titulo', label: 'Título', type: 'text', required: true, localized: true },
    { name: 'texto', type: 'textarea', localized: true },
    // Um botão criado em Definições › Botões (pedido de 02-12-2026) ou o do bloco (texto e ligação abaixo).
    naoTraduzir({
      name: 'botaoPersonalizado',
      label: 'Botão',
      type: 'text',
      admin: { components: { Field: '@/components/admin/EscolherBotao#EscolherBotao' } },
    }),
    {
      name: 'botaoTexto',
      label: 'Texto do botão',
      type: 'text',
      defaultValue: 'Marcar consulta',
      localized: true,
      admin: { condition: (_: unknown, s: { botaoPersonalizado?: string | null }) => !s?.botaoPersonalizado },
    },
    naoTraduzir({
      name: 'botaoLink',
      label: 'Ligação do botão',
      type: 'text',
      defaultValue: '/contactos#formulario',
      admin: { condition: (_: unknown, s: { botaoPersonalizado?: string | null }) => !s?.botaoPersonalizado },
    }),
  ],
}

const Faq: Block = {
  slug: 'faq',
  labels: { singular: 'Perguntas frequentes', plural: 'Perguntas frequentes' },
  fields: [
    visivelLinha,
    distanciaSeguinte,
    {
      name: 'itens',
      type: 'array',
      fields: [
        visivelLinha,
        { name: 'pergunta', type: 'text', required: true, localized: true },
        { name: 'resposta', type: 'textarea', required: true, localized: true },
      ],
    },
  ],
}

/** O endereço das páginas com botão próprio (paginas-fixas.ts) não muda. */
const slugFixo: CollectionBeforeChangeHook = ({ data, originalDoc }) => {
  const antes = (originalDoc as { slug?: string } | undefined)?.slug
  if (antes && SLUGS_FIXOS.includes(antes) && data?.slug !== undefined && data.slug !== antes) {
    throw new APIError(`O endereço desta página é fixo (/${antes}): o back-office e o menu do site dependem dele.`, 400)
  }
  return data
}

/**
 * Páginas construídas por blocos (Honorários, novas páginas...). Sobre Nós,
 * Agendamento, as políticas e a página Artigos têm botão próprio em Menus
 * (paginas-fixas.ts) e não aparecem nesta lista.
 */
/**
 * Menu (lista das páginas, em Definições): só o Administrador vê, altera, cria
 * e elimina (pedido de 08-11-2026). As páginas fixas (Sobre Nós, políticas,
 * Agendamento, topo das listas, Contactos) continuam a ser editadas pela equipa
 * nos botões próprios; publicar continua a ser do Sócio (onlySocioPublishes).
 */
const paginasDaEquipa: Where = { slug: { in: [...FORA_DA_LISTA_PAGINAS] } }
/** Páginas cujo «Visível no site» se muda no topo da lista respetiva (visibilidade-alvos.ts). */
const PAGINAS_COM_INTERRUPTOR_NA_LISTA = ['agendamento', 'equipa', 'areas-de-pratica', 'artigos']
const lerPaginas: Access = (args) => {
  const { req } = args
  if (isAdmin(req.user)) return true
  if (!isStaff(req.user)) return publishedOrStaff(args)
  // A equipa lê as páginas fixas (rascunhos incluídos) e as restantes só como o público.
  return { or: [paginasDaEquipa, { and: [{ _status: { equals: 'published' } }, { visivel: { not_equals: false } }] }] }
}
const alterarPaginas: Access = async ({ req, id }) => {
  if (isAdmin(req.user)) return true
  if (!isStaff(req.user)) return false
  // O slug é traduzível: noutra língua ainda sem slug, a condição paginasDaEquipa falhava e a equipa
  // não conseguia gravar a tradução. Com o id, decide-se pelo slug português (lido sem req, para não
  // mudar a língua do pedido).
  if (id != null) {
    const pt = await req.payload
      .findByID({ collection: 'paginas', id, locale: 'pt', fallbackLocale: false, depth: 0, draft: true, overrideAccess: true, select: { slug: true } })
      .catch(() => null)
    return typeof pt?.slug === 'string' && FORA_DA_LISTA_PAGINAS.includes(pt.slug)
  }
  return paginasDaEquipa
}

export const Paginas: CollectionConfig = {
  slug: 'paginas',
  // O botão do back-office diz "Menu" (pedido do Pedro, 05-11-2026); a pesquisa do site continua a dizer "Páginas".
  labels: { singular: 'Menu', plural: 'Menu' },
  admin: {
    group: 'Definições',
    useAsTitle: 'titulo',
    defaultColumns: ['titulo', 'visivel', 'slug', 'estadoTraducao', '_status'],
    baseFilter: () => ({ slug: { not_in: [...FORA_DA_LISTA_PAGINAS] } }),
    components: { beforeList: ['@/components/admin/GuardaMenu#GuardaMenu'] },
  },
  versions: { drafts: true, maxPerDoc: 50 },
  access: {
    read: lerPaginas,
    readVersions: ({ req }) => isStaff(req.user),
    create: adminOnly,
    update: alterarPaginas,
    delete: adminOnly,
  },
  hooks: { beforeOperation: [onlySocioPublishes], beforeChange: [slugFixo] },
  endpoints: [lerVisibilidade, mudarVisibilidade],
  // Retângulos por tema (pedido de 11-11-2026): 1) «Visível no site» e onde aparece no website;
  // 2) Título e Introdução; 3) Blocos; 4) SEO (grupo próprio). Os campos da coluna da direita ficam fora.
  fields: [
    caixa([
      // «Visível no site» em primeiro lugar, como em todos os menus (pedido de 10-11-2026).
      visivelNoSite(
        'A página abre no site e aparece nos menus em que estiver.',
        'Escondido: a página não abre e sai dos menus, da pesquisa e do sitemap. Continua guardada e pode voltar a ligar-se.',
        // Nas páginas das listas (Agendamentos, Equipa, Áreas, Artigos), o interruptor está no topo da lista: um só sítio.
        { nota: 'Aplica-se ao publicar.', cell: true, condition: (data) => !PAGINAS_COM_INTERRUPTOR_NA_LISTA.includes(String(data?.slug ?? '')) },
      ),
      avisoRascunho,
      // Quadro «Menu do site»: a página no menu do topo e do rodapé (texto, ordem, visível).
      { name: 'menuDoSite', type: 'ui', admin: { components: { Field: '@/components/admin/MenuDoSite#MenuDoSiteCampo' } } },
    ], { site: true }),
    caixa([
      { name: 'titulo', label: 'Título', type: 'text', required: true, localized: true },
      { name: 'introducao', label: 'Introdução', type: 'textarea', localized: true },
    ]),
    // Distâncias verticais da página (pedido de 28-11-2026), como em Contactos; «Por defeito» = atual.
    distancias([
      ['migalhasParaTitulo', 'Migalhas para título', 24],
      ['tituloParaIntroducao', 'Título para introdução', 12],
      ['cabecalhoParaConteudo', 'Introdução para conteúdo', 40],
      ['conteudoParaRodape', 'Fim do conteúdo para rodapé', 64],
    ]),
    // Fundo da página (pedido de 16-12-2026): cor ou fotografia por trás do conteúdo, com transparência.
    fundoDaPagina(),
    slugField('titulo', { traduzivel: true }),
    {
      name: 'aImplementar',
      label: 'Mostrar faixa "A implementar"',
      type: 'checkbox',
      defaultValue: true,
      admin: {
        position: 'sidebar',
        description: 'Desligar quando o texto final estiver aprovado.',
      },
    },
    {
      name: 'paginaJuridica',
      label: 'Página legal',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        description: 'Privacidade, cookies, termos e outros textos jurídicos. Noutras línguas, o site mostra a versão em português até a tradução estar revista.',
      },
    },
    {
      // Não traduzível de propósito: num campo por língua, o recurso ao português podia dar como revista uma tradução que não o foi.
      name: 'traducoesRevistas',
      label: 'Traduções jurídicas revistas',
      type: 'select',
      hasMany: true,
      options: [
        { label: 'Inglês (EN)', value: 'en' },
        { label: 'Francês (FR)', value: 'fr' },
        { label: 'Espanhol (ES)', value: 'es' },
      ],
      // Só um Sócio ou um Advogado confirma a revisão jurídica (decisão de 24-11-2026).
      access: { update: ({ req }) => hasPerfil(req.user, 'admin', 'socio', 'advogado') },
      admin: {
        position: 'sidebar',
        condition: (data) => Boolean(data?.paginaJuridica),
        description: 'Escolha as línguas cuja tradução já foi revista por um Sócio ou Advogado. Só essas mostram a tradução; as outras mostram o português, com uma nota a dizer que só ele faz fé.',
      },
    },
    {
      name: 'largura',
      label: 'Largura do texto',
      type: 'select',
      defaultValue: 'leitura',
      options: [
        { label: 'Coluna de leitura (padrão)', value: 'leitura' },
        { label: 'Larga: até ao botão "Marcar consulta" do topo', value: 'larga' },
      ],
      admin: {
        position: 'sidebar',
        description: 'Larga: o texto ocupa a página até à margem direita do botão "Marcar consulta" (no telemóvel, toda a largura).',
      },
    },
    // Blocos por língua, com cópia do português (pedido de 27-11-2026): quais, quantos e por que ordem.
    caixa([listaPorLingua({ name: 'blocos', type: 'blocks', blocks: [Texto, Imagem, Chamada, Faq] })]),
    seoField,
  ],
}
