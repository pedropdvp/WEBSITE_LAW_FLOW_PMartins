import { addDataAndFileToRequest, type CollectionConfig, type Endpoint, type PayloadRequest } from 'payload'

import { hasPerfil, isSocio, isStaff, nobody } from '@/access/roles'
import { aposAcao, ehLinguaRevisao, ESTADOS, lerAlvo, LINGUAS_REVISAO, ROTULO_ESTADO } from '@/lib/revisao-traducao'
import { configDoAlvo, copiarAlvo, ErroTraducao, gravarEstado, lerNaLingua, resumo, TRADUCOES_SLUG, traduzirAlvo } from '@/lib/traducoes-servidor'
import { tradutorAtivo, usoDoTradutor } from '@/lib/tradutor'

const responder = (status: number, corpo: Record<string, unknown>) => Response.json(corpo, { status })
const erro = (status: number, mensagem: string) => responder(status, { mensagem })

async function corpo(req: PayloadRequest): Promise<Record<string, unknown>> {
  await addDataAndFileToRequest(req)
  return (req.data ?? {}) as Record<string, unknown>
}

/** Estado do tradutor: configurado ou não, e caracteres usados no mês. */
const tradutor: Endpoint = {
  path: '/tradutor',
  method: 'get',
  handler: async (req) => {
    if (!isStaff(req.user)) return erro(403, 'Sem acesso.')
    const t = tradutorAtivo()
    return responder(200, { configurado: Boolean(t), nome: t?.nome ?? null, uso: t ? await usoDoTradutor() : null })
  },
}

/** Tradução automática de uma ficha para uma língua (primeira versão, por rever). */
const automatica: Endpoint = {
  path: '/automatica',
  method: 'post',
  handler: async (req) => {
    if (!isStaff(req.user)) return erro(403, 'Sem acesso.')
    const { alvo, lingua } = await corpo(req)
    if (typeof alvo !== 'string' || !ehLinguaRevisao(lingua)) return erro(400, 'Pedido incompleto.')
    try {
      return responder(200, await traduzirAlvo(req, alvo, lingua))
    } catch (e) {
      if (e instanceof ErroTraducao) return erro(e.estado, e.message)
      req.payload.logger.error({ err: e }, 'Tradução automática')
      return erro(500, 'Não foi possível traduzir esta ficha.')
    }
  },
}

/** «Copiar do português» nos globais (a função do Payload falha nos globais, na versão 3.90). */
const copiar: Endpoint = {
  path: '/copiar',
  method: 'post',
  handler: async (req) => {
    if (!isStaff(req.user)) return erro(403, 'Sem acesso.')
    const { alvo, lingua } = await corpo(req)
    if (typeof alvo !== 'string' || !ehLinguaRevisao(lingua)) return erro(400, 'Pedido incompleto.')
    try {
      return responder(200, await copiarAlvo(req, alvo, lingua))
    } catch (e) {
      if (e instanceof ErroTraducao) return erro(e.estado, e.message)
      req.payload.logger.error({ err: e }, 'Copiar do português')
      return erro(500, 'Não foi possível copiar o conteúdo.')
    }
  },
}

/** «Marcar como revista» (Assistente, Advogado; o Sócio aprova logo) e «Aprovar tradução» (só o Sócio). */
const estado: Endpoint = {
  path: '/estado',
  method: 'post',
  handler: async (req) => {
    const user = req.user
    if (!isStaff(user)) return erro(403, 'Sem acesso.')
    const { alvo: valor, lingua, acao } = await corpo(req)
    const alvo = lerAlvo(valor)
    const cfg = alvo && configDoAlvo(req.payload.config, alvo)
    if (!alvo || !cfg || typeof valor !== 'string' || !ehLinguaRevisao(lingua) || (acao !== 'revista' && acao !== 'aprovar')) return erro(400, 'Pedido incompleto.')
    const socio = isSocio(user)
    if (!socio && !hasPerfil(user, 'assistente', 'advogado')) return erro(403, 'O seu perfil não pode rever traduções.')
    const novo = aposAcao(acao, socio)
    if (!novo) return erro(403, 'Só o Sócio dá o OK final às traduções.')

    // Aprovada numa coleção com rascunhos: publica a última versão guardada, como «Publicar alterações».
    if (novo === 'aprovada' && alvo.tipo === 'colecao' && cfg.rascunhos) {
      const { docs } = await req.payload.findVersions({
        collection: alvo.slug as 'paginas',
        where: { parent: { equals: alvo.id } },
        sort: '-updatedAt',
        limit: 1,
        depth: 0,
        overrideAccess: true,
      })
      if ((docs[0] as { version?: { _status?: string } } | undefined)?.version?._status === 'draft') {
        req.context = { ...req.context, revisaoTraducao: true }
        await req.payload.update({
          collection: alvo.slug as 'paginas',
          id: alvo.id,
          data: { _status: 'published' },
          draft: false,
          overrideAccess: false,
          user,
          req,
          context: { revisaoTraducao: true },
        })
      }
    }

    const pt = await lerNaLingua(req.payload, alvo, cfg, 'pt')
    const t = cfg.titulo && pt ? pt[cfg.titulo] : null
    await gravarEstado(req.payload, {
      alvo: valor,
      lingua,
      estado: novo,
      quem: novo === 'aprovada' ? 'aprovado' : 'revisto',
      utilizador: user?.id,
      titulo: typeof t === 'string' ? t : cfg.rotulo,
    })
    return responder(200, { estado: novo, mensagem: ROTULO_ESTADO[novo] })
  },
}

/** Lista de todas as fichas traduzíveis, com o que falta e o estado, numa língua. */
const resumoEndpoint: Endpoint = {
  path: '/resumo',
  method: 'get',
  handler: async (req) => {
    if (!isStaff(req.user)) return erro(403, 'Sem acesso.')
    const lingua = new URL(req.url ?? '', 'http://x').searchParams.get('lingua')
    if (!ehLinguaRevisao(lingua)) return erro(400, 'Língua inválida.')
    return responder(200, { lingua, linhas: await resumo(req.payload, lingua) })
  },
}

/**
 * Definições › Traduções: estado da tradução de cada ficha por língua (EN, FR,
 * ES) e tradução automática de tudo o que falta. Só se altera pelos botões
 * (endpoints acima e lib/revisao-traducao.ts), nunca à mão.
 */
export const Traducoes: CollectionConfig = {
  slug: TRADUCOES_SLUG,
  labels: { singular: 'Tradução', plural: 'Traduções' },
  admin: {
    group: 'Definições',
    useAsTitle: 'titulo',
    description: 'Tradução automática para inglês, francês e espanhol e revisão: Assistente ou Advogado revê, o Sócio dá o OK final.',
    components: { views: { list: { Component: '@/components/admin/VistaTraducoes#VistaTraducoes' } } },
  },
  access: { read: ({ req }) => isStaff(req.user), create: nobody, update: nobody, delete: nobody },
  endpoints: [tradutor, automatica, copiar, estado, resumoEndpoint],
  fields: [
    { name: 'alvo', label: 'Ficha', type: 'text', required: true, index: true },
    { name: 'titulo', label: 'Título', type: 'text' },
    { name: 'lingua', label: 'Língua', type: 'select', required: true, options: LINGUAS_REVISAO.map((l) => ({ label: l.toUpperCase(), value: l })) },
    { name: 'estado', type: 'select', required: true, options: ESTADOS.map((e) => ({ label: ROTULO_ESTADO[e], value: e })) },
    { name: 'caracteres', label: 'Caracteres traduzidos', type: 'number' },
    { name: 'traduzidoPor', label: 'Tradução automática pedida por', type: 'relationship', relationTo: 'users' },
    { name: 'traduzidoEm', label: 'Tradução automática em', type: 'date' },
    { name: 'revistoPor', label: 'Revista por', type: 'relationship', relationTo: 'users' },
    { name: 'revistoEm', label: 'Revista em', type: 'date' },
    { name: 'aprovadoPor', label: 'Aprovada por', type: 'relationship', relationTo: 'users' },
    { name: 'aprovadoEm', label: 'Aprovada em', type: 'date' },
  ],
}
