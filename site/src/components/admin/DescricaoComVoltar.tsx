import { ViewDescription } from '@payloadcms/ui'
import type { ServerProps } from 'payload'
import React from 'react'

import { BotaoVoltar } from './BotaoVoltar'
import { naLista } from './naLista'

type Props = ServerProps & {
  description?: unknown
  collectionSlug?: string
  /** Nome da lista, para «Voltar a …» (do plural da coleção). */
  rotulo?: string
  /** Página de Definições ou Menus (global): «Voltar» só quando se veio de outro sítio. */
  global?: boolean
}

/**
 * Por baixo do título de todas as fichas e páginas do back-office: «‹ Voltar a
 * …» (BotaoVoltar) e a descrição de sempre. Nas listas, só a descrição.
 */
export function DescricaoComVoltar(props: Props) {
  const { description, collectionSlug, rotulo, global } = props
  const lista = !global && naLista(props)
  return (
    <>
      {!lista && <BotaoVoltar colecao={global ? undefined : collectionSlug} rotulo={rotulo} />}
      {typeof description === 'string' && description ? (
        <ViewDescription description={description} />
      ) : null}
    </>
  )
}
