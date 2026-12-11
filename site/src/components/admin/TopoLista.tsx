import type { ServerProps } from 'payload'
import Link from 'next/link'
import React from 'react'

import { isSocio } from '@/access/roles'
import { PAGINAS_DE_LISTA, type PaginaDeLista } from '@/lib/paginas-fixas'
import { voltarPara } from '@/lib/voltar'

import { BotaoVoltar } from './BotaoVoltar'
import { CriarPaginaLista } from './CriarPaginaLista'
import { InterruptorVisivel } from './InterruptorVisivel'
import { MenuDoSite } from './MenuDoSite'
import { naLista } from './naLista'


/**
 * Topo das listas Equipa, Áreas de prática e Artigos & Publicações:
 * «Visível no site», o quadro do menu da página de lista e a ligação ao título,
 * à introdução, aos blocos de texto e ao SEO dessa página (com pré-visualização em direto). Se a página ainda não existir, o
 * Sócio cria-a com os textos atuais do site.
 */
/** A lista do back-office de cada página de lista (para «Voltar a …»). */
const COLECAO: Record<PaginaDeLista, string> = { equipa: 'advogados', 'areas-de-pratica': 'areas', artigos: 'artigos' }

async function TopoLista(props: ServerProps, slug: PaginaDeLista) {
  const { payload, permissions, user } = props
  const base = PAGINAS_DE_LISTA[slug]
  // Na ficha de cada registo (o mesmo espaço Description): só «‹ Voltar a …» à lista.
  if (!naLista(props)) return <BotaoVoltar colecao={COLECAO[slug]} rotulo={base.seccao} />
  if (!payload) return null
  const admin = payload.config.routes.admin
  const api = `${payload.config.serverURL}${payload.config.routes.api}`
  let pagina: { id: number | string } | undefined
  if (permissions?.collections?.paginas?.read) {
    const { docs } = await payload.find({
      collection: 'paginas',
      where: { slug: { equals: slug } },
      select: { slug: true },
      depth: 0,
      draft: true,
      limit: 1,
      overrideAccess: true,
    })
    pagina = docs[0]
  }
  return (
    <div className="wsb-texto-pagina wsb-lista-cabeca">
      <InterruptorVisivel alvo={slug} />
      <MenuDoSite destino={`/${slug}`} nome={base.seccao}>
        {pagina ? (
          <Link className="wsb-topo-btn wsb-pagina-btn" href={`${admin}/collections/paginas/${pagina.id}?${voltarPara(`${admin}/collections/${COLECAO[slug]}`, base.seccao)}`} prefetch={false}>
            Abrir e editar
          </Link>
        ) : isSocio(user) ? (
          <CriarPaginaLista api={api} admin={admin} slug={slug} seccao={base.seccao} titulo={base.titulo} introducao={base.introducao} voltar={voltarPara(`${admin}/collections/${COLECAO[slug]}`, base.seccao)} />
        ) : (
          <p className="wsb-menu-site-nota">A página ainda não existe; um Sócio pode criá-la.</p>
        )}
      </MenuDoSite>
    </div>
  )
}

export const TopoEquipa = (p: ServerProps) => TopoLista(p, 'equipa')
export const TopoAreas = (p: ServerProps) => TopoLista(p, 'areas-de-pratica')
export const TopoArtigos = (p: ServerProps) => TopoLista(p, 'artigos')

/**
 * Definições > Redes Sociais: «Visível no site» do bloco das redes no rodapé,
 * em primeiro lugar (só na lista), e a descrição da secção.
 */
export function TopoRedes(props: ServerProps & { description?: string }) {
  const texto = typeof props.description === 'string' ? props.description : null
  return (
    <div className="wsb-texto-pagina wsb-lista-cabeca">
      {naLista(props) ? <InterruptorVisivel alvo="redes-sociais" /> : <BotaoVoltar colecao="redes-sociais" rotulo="Redes Sociais" />}
      {texto && <p className="wsb-descricao-lista">{texto}</p>}
    </div>
  )
}
