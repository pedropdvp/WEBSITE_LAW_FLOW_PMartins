import type { CollectionConfig, Endpoint, PayloadRequest } from 'payload'

import { semModulo } from '@/access/modulos'
import { isSocio, nobody, socioOnly } from '@/access/roles'
import { RASCUNHOS_SLUG } from '@/hooks/rascunhos'
import { COLECOES_COM_APROVACAO } from '@/lib/rascunhos'

/** Só depois de aprovado, rejeitado ou eliminado. */
const decidido = (data: Record<string, unknown> | undefined) => data?.estado !== 'pendente'

const responder = (status: number, mensagem: string) => Response.json({ mensagem }, { status })

async function pedidoDe(req: PayloadRequest) {
  if (!isSocio(req.user)) return { erro: responder(403, 'Só o Sócio aprova ou rejeita rascunhos.') }
  const bloqueio = await semModulo(req, 'rascunhos')
  if (bloqueio) return { erro: bloqueio }
  const id = req.routeParams?.id as string | undefined
  const pedido = id
    ? await req.payload.findByID({ collection: RASCUNHOS_SLUG, id, depth: 0, overrideAccess: true, req }).catch(() => null)
    : null
  if (!pedido) return { erro: responder(404, 'Pedido não encontrado.') }
  if (pedido.estado !== 'pendente') return { erro: responder(409, 'Este pedido já foi decidido.') }
  if (!(pedido.colecao in COLECOES_COM_APROVACAO)) return { erro: responder(400, 'Coleção sem aprovação.') }
  return { pedido }
}

/** Publica o rascunho (a última versão guardada), como o botão "Publicar alterações". */
const aprovar: Endpoint = {
  path: '/:id/aprovar',
  method: 'post',
  handler: async (req) => {
    const { pedido, erro } = await pedidoDe(req)
    if (erro) return erro
    await req.payload.update({
      collection: pedido.colecao as 'paginas',
      id: pedido.documento,
      data: { _status: 'published' },
      draft: false,
      overrideAccess: false,
      user: req.user,
      req,
    })
    // O hook registarRascunho fecha o pedido como "Aprovado".
    return responder(200, 'Rascunho aprovado e publicado.')
  },
}

/**
 * Rejeita: o conteúdo volta à última versão publicada (o rascunho fica no
 * histórico de versões). Um conteúdo novo, nunca publicado, fica como rascunho
 * e continua fora do site.
 */
const rejeitar: Endpoint = {
  path: '/:id/rejeitar',
  method: 'post',
  handler: async (req) => {
    const { pedido, erro } = await pedidoDe(req)
    if (erro) return erro
    const colecao = pedido.colecao as 'paginas'
    const { docs } = await req.payload.findVersions({
      collection: colecao,
      where: { and: [{ parent: { equals: pedido.documento } }, { 'version._status': { equals: 'published' } }] },
      sort: '-updatedAt',
      limit: 1,
      depth: 0,
      overrideAccess: true,
      req,
    })
    if (docs[0]) {
      await req.payload.restoreVersion({ collection: colecao, id: String(docs[0].id), depth: 0, overrideAccess: false, user: req.user, req })
    }
    await req.payload.update({
      collection: RASCUNHOS_SLUG,
      id: pedido.id,
      // colecao e documento vão sempre: dentro de uma reposição de versão, o Payload
      // valida os campos obrigatórios sem os ir buscar ao registo guardado.
      data: { colecao: pedido.colecao, documento: pedido.documento, estado: 'rejeitado', decididoPor: req.user!.id as number, decididoEm: new Date().toISOString() },
      overrideAccess: true,
      req,
    })
    return responder(200, docs[0] ? 'Rascunho rejeitado: o conteúdo voltou à versão publicada.' : 'Rascunho rejeitado: o conteúdo continua fora do site.')
  },
}

/**
 * Definições > Rascunhos: pedidos de aprovação dos Advogados e Assistentes.
 * Só o Sócio lê. Os registos são escritos pelo servidor (hooks/rascunhos.ts);
 * ninguém os cria, altera ou apaga à mão.
 */
export const Rascunhos: CollectionConfig = {
  slug: RASCUNHOS_SLUG,
  labels: { singular: 'Rascunho', plural: 'Rascunhos' },
  admin: {
    // Em Definições (pedido de 08-11-2026).
    group: 'Definições',
    useAsTitle: 'titulo',
    defaultColumns: ['titulo', 'colecao', 'autor', 'pedidoEm', 'estado'],
    description:
      'Rascunhos dos Advogados e Assistentes à espera de aprovação. Abra um pedido para ver o texto antes e depois e para o aprovar (publicar) ou rejeitar.',
    listSearchableFields: ['titulo'],
  },
  defaultSort: '-pedidoEm',
  access: { read: socioOnly, create: nobody, update: nobody, delete: nobody },
  endpoints: [aprovar, rejeitar],
  fields: [
    {
      name: 'comparacao',
      type: 'ui',
      admin: { components: { Field: '@/components/admin/ComparacaoRascunho#ComparacaoRascunho' } },
    },
    {
      name: 'estado',
      type: 'select',
      required: true,
      defaultValue: 'pendente',
      index: true,
      options: [
        { label: 'Por aprovar', value: 'pendente' },
        { label: 'Aprovado (publicado)', value: 'aprovado' },
        { label: 'Rejeitado', value: 'rejeitado' },
        { label: 'Conteúdo eliminado', value: 'eliminado' },
      ],
      admin: { position: 'sidebar', readOnly: true },
    },
    { name: 'titulo', label: 'Conteúdo', type: 'text', admin: { readOnly: true } },
    {
      name: 'colecao',
      label: 'Secção',
      type: 'select',
      required: true,
      options: Object.entries(COLECOES_COM_APROVACAO).map(([value, label]) => ({ label, value })),
      admin: { readOnly: true },
    },
    { name: 'documento', type: 'text', required: true, index: true, admin: { hidden: true } },
    { name: 'novo', label: 'Conteúdo novo (nunca publicado)', type: 'checkbox', admin: { readOnly: true, position: 'sidebar' } },
    { name: 'autor', label: 'Pedido de', type: 'relationship', relationTo: 'users', admin: { readOnly: true, position: 'sidebar' } },
    {
      name: 'pedidoEm',
      label: 'Rascunho guardado em',
      type: 'date',
      admin: { readOnly: true, position: 'sidebar', date: { pickerAppearance: 'dayAndTime', displayFormat: 'dd/MM/yyyy HH:mm' } },
    },
    { name: 'decididoPor', label: 'Decidido por', type: 'relationship', relationTo: 'users', admin: { readOnly: true, position: 'sidebar', condition: decidido } },
    {
      name: 'decididoEm',
      label: 'Decidido em',
      type: 'date',
      admin: { readOnly: true, position: 'sidebar', condition: decidido, date: { pickerAppearance: 'dayAndTime', displayFormat: 'dd/MM/yyyy HH:mm' } },
    },
    { name: 'alteracoes', label: 'Alterações', type: 'json', admin: { hidden: true } },
  ],
}
