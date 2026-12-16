import type { CollectionConfig, Field } from 'payload'

import { isStaff, publishedOrStaff, socioOnly, staffOnly } from '@/access/roles'
import { onlySocioPublishes } from '@/access/workflow'
import { avisoRascunho, distancias, fundoDaPagina, ordemField, seoField, slugField, tamanhoLetra, visivelField, visivelLinha } from '@/fields/common'
import { listaPorLingua } from '@/fields/localizacao'

/** Áreas de prática. Advogados propõem e assistentes editam; o sócio publica. */
export const Areas: CollectionConfig = {
  slug: 'areas',
  labels: { singular: 'Área de prática', plural: 'Áreas de prática' },
  admin: {
    group: 'Menus',
    useAsTitle: 'nome',
    defaultColumns: ['nome', 'visivel', 'ordem', 'estadoTraducao', '_status'],
    // Menu do site e título/introdução da página /areas-de-pratica.
    components: { Description: '@/components/admin/TopoLista#TopoAreas' },
  },
  versions: { drafts: true, maxPerDoc: 50 },
  access: {
    read: publishedOrStaff,
    readVersions: ({ req }) => isStaff(req.user),
    create: staffOnly,
    update: staffOnly,
    delete: socioOnly,
  },
  hooks: { beforeOperation: [onlySocioPublishes] },
  fields: [
    avisoRascunho,
    visivelField,
    { name: 'nome', type: 'text', required: true, localized: true },
    slugField('nome', { traduzivel: true }),
    ordemField,
    { name: 'curto', label: 'Nome curto (menus e cartões)', type: 'text', localized: true },
    { name: 'frase', label: 'Frase do mega-menu', type: 'text', localized: true },
    {
      name: 'resposta',
      label: 'Parágrafo-resposta (2 a 3 frases)',
      type: 'textarea',
      localized: true,
      admin: { description: 'O que a área cobre, para quem e onde. Lido pelos motores de pesquisa e de IA.' },
    },
    { name: 'tituloComoAjudar', label: 'Título «Como podemos ajudar»', type: 'text', localized: true, admin: { description: 'Vazio: «Como podemos ajudar» (ou a tradução da língua).' } },
    { name: 'descricao', label: 'Descrição', type: 'richText', localized: true },
    // Tamanho de letra de cada grupo de textos (pedido de 28-11-2026); «Por defeito» = o tamanho atual.
    {
      name: 'tamanhos',
      label: 'Tamanhos de letra',
      type: 'group',
      admin: { className: 'wsb-caixa', description: '«Por defeito» mantém o tamanho atual do design.' },
      fields: [
        {
          type: 'row',
          fields: [
            tamanhoLetra('nome', 'Nome da área (título da página)', '48 px; 34 px no telemóvel'),
            tamanhoLetra('nomeNaLista', 'Nome na lista das áreas', '14 px'),
            tamanhoLetra('resposta', 'Parágrafo-resposta (ou frase)', '18 px'),
            tamanhoLetra('tituloComoAjudar', 'Título «Como podemos ajudar»', '26 px'),
            tamanhoLetra('descricao', 'Descrição', '16 px'),
            tamanhoLetra('subareas', 'Subáreas', '15 px'),
            tamanhoLetra('detalheSubareas', 'Detalhe das subáreas', '14 px'),
            tamanhoLetra('perguntas', 'Perguntas frequentes: perguntas', '18 px'),
            tamanhoLetra('respostasFaq', 'Perguntas frequentes: respostas', '16 px'),
          ].map((f) => ({ ...f, admin: { width: '33%' } }) as Field),
        },
      ],
    },
    // Distâncias verticais da página da área, de cima para baixo (pedido de 28-11-2026), como em Contactos.
    distancias([
      ['migalhasParaNome', 'Migalhas para nome da área', 24],
      ['nomeParaResposta', 'Nome para parágrafo-resposta', 12],
      ['respostaParaBotao', 'Parágrafo-resposta para «Marcar consulta»', 20],
      ['cabecalhoParaConteudo', 'Cabeçalho para «Como podemos ajudar»', 40],
      ['tituloParaDescricao', '«Como podemos ajudar» para descrição', 16],
      ['descricaoParaFaq', 'Descrição para perguntas frequentes', 40],
      ['conteudoParaResponsaveis', 'Conteúdo para advogados responsáveis (ou artigos)', 64],
      ['responsaveisParaArtigos', 'Advogados para artigos relacionados', 64],
      ['artigosParaVoltar', 'Último bloco para «Todas as áreas»', 64],
      ['voltarParaRodape', '«Todas as áreas» para rodapé', 64],
    ]),
    // Fundo da página da área (pedido de 16-12-2026): cor ou fotografia, com transparência.
    fundoDaPagina(),
    // Listas por língua, com cópia do português (pedido de 27-11-2026): quais, quantas e por que ordem.
    listaPorLingua({
      name: 'subareas',
      label: 'Subáreas',
      type: 'array',
      fields: [
        // Duas visibilidades independentes (pedido de 28-11-2026). A primeira continua a ser o campo
        // «visivel» de sempre, para não perder o que já estava escolhido.
        {
          type: 'row',
          fields: [
            { ...visivelLinha, label: 'Visível em Início / Áreas de Prática', admin: { width: '50%' } } as Field,
            { name: 'visivelNaArea', label: 'Visível em Início / Áreas de Prática / [esta área]', type: 'checkbox', defaultValue: true, admin: { width: '50%' } },
          ],
        },
        { name: 'nome', type: 'text', required: true, localized: true },
        {
          name: 'detalhe',
          label: 'Detalhe (opcional)',
          type: 'text',
          localized: true,
          admin: { description: 'Aparece por baixo da subárea, ex.: "Compliance laboral e normas de segurança".' },
        },
      ],
    }),
    listaPorLingua({
      name: 'faq',
      label: 'Perguntas frequentes',
      type: 'array',
      fields: [
        visivelLinha,
        { name: 'pergunta', type: 'text', required: true, localized: true },
        { name: 'resposta', type: 'textarea', required: true, localized: true },
      ],
    }),
    { name: 'responsaveis', label: 'Advogados responsáveis', type: 'relationship', relationTo: 'advogados', hasMany: true },
    seoField,
  ],
}
