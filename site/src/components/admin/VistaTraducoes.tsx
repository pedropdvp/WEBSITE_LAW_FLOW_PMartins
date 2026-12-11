import { Gutter } from '@payloadcms/ui'
import React from 'react'

import { VistaTraducoesCliente } from './VistaTraducoesCliente'

/** Definições › Traduções (em vez da lista da coleção): ver components/admin/VistaTraducoesCliente.tsx. */
export function VistaTraducoes() {
  return (
    <Gutter className="wsb-traducoes">
      <VistaTraducoesCliente />
    </Gutter>
  )
}
