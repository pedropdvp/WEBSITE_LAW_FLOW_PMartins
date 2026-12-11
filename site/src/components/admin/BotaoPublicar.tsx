'use client'

import { PublishButton, useAuth } from '@payloadcms/ui'
import React from 'react'

/**
 * "Publicar alterações" só para o Sócio. Advogados e Assistentes guardam
 * rascunhos (ver AvisoRascunho.tsx); a regra também é aplicada no servidor
 * (access/workflow.ts), por isso esconder o botão é só para não confundir.
 */
export function BotaoPublicar(props: React.ComponentProps<typeof PublishButton>) {
  const { user } = useAuth()
  if (!['socio', 'admin'].includes((user as { perfil?: string } | null)?.perfil ?? '')) return null
  return <PublishButton {...props} />
}
