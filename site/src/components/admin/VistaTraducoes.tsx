import { Gutter, SetStepNav } from '@payloadcms/ui'
import React from 'react'

import { VistaTraducoesCliente } from './VistaTraducoesCliente'

/** Definições › Traduções (em vez da lista da coleção): ver components/admin/VistaTraducoesCliente.tsx. */
export function VistaTraducoes() {
  return (
    <Gutter className="wsb-traducoes">
      {/* Caminho no topo. A lista do Payload, que esta vista substitui, é que o definia: sem ele,
          o símbolo à esquerda não é uma ligação para o início. */}
      <SetStepNav nav={[{ label: 'Traduções' }]} />
      <VistaTraducoesCliente />
    </Gutter>
  )
}
