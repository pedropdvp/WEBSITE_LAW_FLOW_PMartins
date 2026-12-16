import { APIError, type CollectionBeforeChangeHook, type CollectionConfig, type Where } from 'payload'

import { advogadoIdOf, asUser, hasPerfil, isStaff, publishedOrStaff, socioOnly, staffOnly } from '@/access/roles'
import { onlySocioPublishes } from '@/access/workflow'
import { avisoRascunho, fundoDaPagina, seoField, slugField, soImagens, visivelField, visivelLinha } from '@/fields/common'
import { copiadoDoPT } from '@/fields/localizacao'

/**
 * Um advogado escreve sempre em seu nome; não pode atribuir o artigo a outro.
 * Só o perfil Advogado: hasPerfil deixa passar o Administrador em todos os perfis, e o Administrador
 * (como o Sócio) escolhe o autor; antes, gravar um artigo como Administrador dava erro.
 */
const autorProprio: CollectionBeforeChangeHook = ({ data, req }) => {
  if (!isStaff(req.user) || asUser(req.user)?.perfil !== 'advogado') return data
  const own = advogadoIdOf(req.user)
  if (!own) throw new APIError('A sua conta não está ligada a um perfil de advogado.', 403)
  data.autor = own
  return data
}

/** Endereço https:// (publicações noutros sites). */
const https = (v: unknown): true | string =>
  !v || (typeof v === 'string' && /^https:\/\/\S+$/.test(v.trim())) ? true : 'Use um endereço completo, a começar por https://.'

/** Ligação útil: caminho do site, https:// ou email. */
const ligacao = (v: unknown): true | string =>
  typeof v === 'string' && /^(\/(?!\/)\S*|https:\/\/\S+|mailto:\S+)$/.test(v.trim())
    ? true
    : 'Use um caminho do site (/contactos), um endereço https:// ou mailto:.'

/**
 * Artigos & Publicações. Todos escrevem rascunhos; o sócio aprova e publica.
 * O advogado só edita os artigos de que é autor.
 */
export const Artigos: CollectionConfig = {
  slug: 'artigos',
  labels: { singular: 'Artigo', plural: 'Artigos & Publicações' },
  admin: {
    group: 'Menus',
    useAsTitle: 'titulo',
    defaultColumns: ['titulo', 'visivel', 'tipo', 'autor', 'publicadoEm', 'estadoTraducao', '_status'],
    // Menu do site e título/introdução da página /artigos (fora da lista Página).
    components: { Description: '@/components/admin/TopoLista#TopoArtigos' },
  },
  versions: { drafts: true, maxPerDoc: 50 },
  access: {
    read: publishedOrStaff,
    readVersions: ({ req }) => isStaff(req.user),
    create: staffOnly,
    update: ({ req }) => {
      if (hasPerfil(req.user, 'socio', 'assistente')) return true
      if (hasPerfil(req.user, 'advogado')) {
        const own = advogadoIdOf(req.user)
        // O autor é por língua (vazio, vale o do PT): a base de dados só procura na língua
        // pedida, por isso conta também o autor em português.
        return own ? ({ or: [{ autor: { equals: own } }, { 'autor.pt': { equals: own } }] } as Where) : false
      }
      return false
    },
    delete: socioOnly,
  },
  hooks: {
    beforeOperation: [onlySocioPublishes],
    beforeChange: [autorProprio],
  },
  fields: [
    avisoRascunho,
    visivelField,
    { name: 'titulo', label: 'Título', type: 'text', required: true, localized: true },
    slugField('titulo', { traduzivel: true }),
    // Por língua, com cópia do português (pedido de 27-11-2026): tipo, autor, datas, diploma, formato e ligação.
    copiadoDoPT({
      name: 'tipo',
      type: 'select',
      required: true,
      defaultValue: 'opiniao',
      options: [
        { label: 'Artigo de opinião', value: 'opiniao' },
        { label: 'Alerta legislativo', value: 'alerta' },
        { label: 'Publicação ou presença em media', value: 'media' },
      ],
    }),
    copiadoDoPT({ name: 'autor', type: 'relationship', relationTo: 'advogados', required: true, admin: { position: 'sidebar' } }),
    { name: 'areas', label: 'Áreas de prática', type: 'relationship', relationTo: 'areas', hasMany: true },
    copiadoDoPT({ name: 'publicadoEm', label: 'Data de publicação', type: 'date', admin: { position: 'sidebar' } }),
    copiadoDoPT({ name: 'revistoEm', label: 'Data de revisão', type: 'date', admin: { position: 'sidebar' } }),
    copiadoDoPT({ name: 'diploma', label: 'Diploma (alertas legislativos)', type: 'text', admin: { condition: (d) => d?.tipo === 'alerta' } }),
    copiadoDoPT({
      name: 'formato',
      label: 'Onde se lê',
      type: 'radio',
      defaultValue: 'site',
      options: [
        { label: 'No site (texto escrito aqui)', value: 'site' },
        { label: 'Noutro site (ligação para a publicação original)', value: 'externo' },
      ],
      admin: {
        layout: 'horizontal',
        description: 'Noutro site: na lista de artigos, o cartão abre diretamente a publicação original (jornal, revista, site).',
      },
    }),
    {
      type: 'row',
      fields: [
        copiadoDoPT({
          name: 'linkExterno',
          label: 'Ligação para a publicação original',
          type: 'text',
          validate: (v: unknown, { siblingData }: { siblingData: { formato?: string } }) =>
            siblingData?.formato === 'externo' && !v ? 'Indique o endereço da publicação original.' : https(v),
          admin: { width: '60%', description: 'Endereço https:// do artigo no jornal, revista ou site onde foi publicado.' },
        }),
        {
          name: 'fonte',
          label: 'Publicado em',
          type: 'text',
          localized: true,
          admin: { width: '40%', description: 'Nome da publicação, por exemplo o jornal ou a revista.' },
        },
      ],
    },
    { name: 'resumo', type: 'textarea', localized: true, maxLength: 300 },
    { name: 'imagem', localized: true, type: 'upload', relationTo: 'media', filterOptions: soImagens },
    {
      name: 'conteudo',
      label: 'Texto',
      type: 'richText',
      localized: true,
      admin: { description: 'Texto do artigo. Para pôr uma ligação, selecione as palavras e use o botão de ligação da barra de edição.' },
    },
    {
      name: 'ficheiro', localized: true,
      label: 'Ficheiro PDF (opcional)',
      type: 'upload',
      relationTo: 'media',
      filterOptions: { mimeType: { equals: 'application/pdf' } },
      admin: { description: 'Por exemplo, a versão em PDF da publicação. Aparece como "Descarregar PDF".' },
    },
    {
      name: 'ligacoes',
      label: 'Ligações úteis',
      type: 'array',
      maxRows: 10,
      labels: { singular: 'Ligação', plural: 'Ligações' },
      admin: { description: 'Aparecem no fim do artigo, por exemplo o diploma no Diário da República ou uma página do site.' },
      fields: [
        visivelLinha,
        {
          type: 'row',
          fields: [
            { name: 'texto', type: 'text', required: true, localized: true, admin: { width: '45%' } },
            { name: 'url', localized: true, label: 'Endereço', type: 'text', required: true, validate: ligacao, admin: { width: '55%' } },
          ],
        },
      ],
    },
    // Fundo da página do artigo (pedido de 16-12-2026): cor ou fotografia, com transparência.
    fundoDaPagina(),
    seoField,
  ],
}
