import type { ServerProps } from 'payload'
import React from 'react'

import { DescricaoComVoltar } from './DescricaoComVoltar'
import { GerarCobranca } from './GerarCobranca'
import { naLista } from './naLista'

/**
 * Plataforma > Cobranças: por baixo do título, a descrição e, na lista, o
 * quadro «Gerar cobrança» antes da pesquisa (a pesquisa abre o retângulo
 * «Registos», pedido de 11-11-2026). Nas fichas, «‹ Voltar a Cobranças».
 */
export function DescricaoCobrancas(props: ServerProps & { description?: unknown; collectionSlug?: string }) {
  return (
    <>
      <DescricaoComVoltar {...props} rotulo="Cobranças" />
      {naLista(props) && <GerarCobranca />}
    </>
  )
}
