import React from 'react'

import { jsonLdTexto } from '@/lib/seo'

/** Dados estruturados (schema.org) para motores de pesquisa e assistentes de IA. */
export function JsonLd({ dados }: { dados: Record<string, unknown> | Record<string, unknown>[] }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdTexto(dados) }} />
}
