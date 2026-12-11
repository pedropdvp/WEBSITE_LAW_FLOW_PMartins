'use client'

import { useFormModified } from '@payloadcms/ui'
import React from 'react'

/**
 * "Editar" na barra do "Guardar", à esquerda dele (pedido de 05-11-2026), em
 * vez do separador "Editar" do topo, que nesta vista fica escondido
 * (custom.scss: .wsb-editar-ativo). Nas Versões o separador volta a aparecer,
 * para regressar à edição.
 *
 * Tem as cores do botão de gravar ao lado ("Guardar", ou "Guardar rascunho"
 * nas coleções com rascunhos): apagado enquanto não há alterações por gravar,
 * ativo assim que há alguma. Não é clicável: é a vista atual.
 */
export function BotaoEditarAtivo({ rotulo = 'Editar', estilo = 'primary' }: { rotulo?: string; estilo?: 'primary' | 'secondary' }) {
  const alterado = useFormModified()
  return (
    <span
      className={`btn btn--style-${estilo} btn--size-medium btn--no-margin wsb-editar-ativo${alterado ? '' : ' btn--disabled'}`}
      aria-current="page"
    >
      <span className="btn__content">
        <span className="btn__label">{rotulo}</span>
      </span>
    </span>
  )
}
