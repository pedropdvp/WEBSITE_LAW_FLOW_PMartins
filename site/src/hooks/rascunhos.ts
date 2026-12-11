/**
 * Pedidos de aprovação (Definições > Rascunhos).
 *
 * - Um Advogado ou Assistente grava um rascunho → abre (ou atualiza) o pedido
 *   pendente desse conteúdo, com o autor, a data e o que muda (antes/depois).
 * - O Sócio publica → o pedido passa a "Aprovado".
 * - O conteúdo é eliminado → o pedido passa a "Eliminado".
 *
 * Corre no servidor, depois de cada gravação, e por isso vale para o painel e
 * para a API. Um erro aqui nunca bloqueia a gravação do conteúdo.
 */
import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, PayloadRequest } from 'payload'

import { isSocio } from '@/access/roles'
import { compararDocs } from '@/lib/rascunhos'

export const RASCUNHOS_SLUG = 'rascunhos'

async function pedidoPendente(req: PayloadRequest, colecao: string, documento: string) {
  const { docs } = await req.payload.find({
    collection: RASCUNHOS_SLUG,
    where: { and: [{ colecao: { equals: colecao } }, { documento: { equals: documento } }, { estado: { equals: 'pendente' } }] },
    depth: 0,
    limit: 1,
    overrideAccess: true,
    req,
  })
  return docs[0] ?? null
}

export const registarRascunho: CollectionAfterChangeHook = async ({ collection, doc, req }) => {
  if (!req.user) return doc // seed e tarefas internas
  try {
    const colecao = collection.slug as 'paginas' | 'areas' | 'advogados' | 'artigos'
    const documento = String(doc.id)
    const status = (doc as { _status?: string })._status
    const pendente = await pedidoPendente(req, colecao, documento)
    const agora = new Date().toISOString()

    if (status === 'published') {
      if (pendente) {
        await req.payload.update({
          collection: RASCUNHOS_SLUG,
          id: pendente.id,
          data: { colecao, documento, estado: 'aprovado', decididoPor: req.user.id as number, decididoEm: agora },
          overrideAccess: true,
          req,
        })
      }
      return doc
    }
    if (status !== 'draft') return doc
    // O Sócio publica o que escreve: um rascunho dele só fica registado se já havia um pedido aberto.
    if (isSocio(req.user) && !pendente) return doc

    // "Antes": a versão publicada (a tabela principal guarda a última publicação).
    const publicado = await req.payload
      .findByID({ collection: colecao as 'paginas', id: doc.id, draft: false, depth: 0, overrideAccess: true, req })
      .catch(() => null)
    const antes = (publicado as { _status?: string } | null)?._status === 'published' ? publicado : null
    const alteracoes = compararDocs(collection.fields, antes as Record<string, unknown> | null, doc)
    const tituloCampo = collection.admin?.useAsTitle ?? 'id'
    const titulo = String((doc as Record<string, unknown>)[tituloCampo] ?? `#${documento}`)

    const dados = {
      titulo,
      colecao,
      documento,
      novo: !antes,
      pedidoEm: agora,
      alteracoes,
      // Se o Sócio continuar a editar um pedido aberto, o autor do pedido mantém-se.
      ...(isSocio(req.user) ? {} : { autor: req.user.id as number }),
    }
    if (pendente) {
      await req.payload.update({ collection: RASCUNHOS_SLUG, id: pendente.id, data: dados, overrideAccess: true, req })
    } else {
      await req.payload.create({ collection: RASCUNHOS_SLUG, data: { ...dados, estado: 'pendente' }, overrideAccess: true, req })
    }
  } catch (e) {
    req.payload.logger.error({ err: e }, 'Falha ao registar o pedido de aprovação do rascunho')
  }
  return doc
}

export const fecharRascunhoEliminado: CollectionAfterDeleteHook = async ({ collection, doc, req }) => {
  try {
    const pendente = await pedidoPendente(req, collection.slug, String(doc.id))
    if (pendente) {
      await req.payload.update({
        collection: RASCUNHOS_SLUG,
        id: pendente.id,
        data: { colecao: pendente.colecao, documento: pendente.documento, estado: 'eliminado', decididoPor: (req.user?.id as number) ?? undefined, decididoEm: new Date().toISOString() },
        overrideAccess: true,
        req,
      })
    }
  } catch (e) {
    req.payload.logger.error({ err: e }, 'Falha ao fechar o pedido de aprovação de um conteúdo eliminado')
  }
  return doc
}
