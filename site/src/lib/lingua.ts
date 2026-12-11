/**
 * Língua do pedido no servidor: vem do proxy (src/proxy.ts), que a lê do
 * endereço (/en/…, /fr/…, /es/…; sem prefixo = português).
 */
import { headers } from 'next/headers'
import { cache } from 'react'

import { ehLingua, LINGUA_BASE, type LinguaSite } from './rotas'

export { LINGUAS_IMPLEMENTADAS } from './rotas'

/** Os mesmos nomes de src/proxy.ts (não se importa de lá para não trazer o proxy para as páginas). */
const CABECALHO_LINGUA = 'x-wsb-lingua'
const CABECALHO_CAMINHO = 'x-wsb-caminho'

export const linguaAtual = cache(async (): Promise<LinguaSite> => {
  const l = (await headers()).get(CABECALHO_LINGUA)
  return ehLingua(l) ? l : LINGUA_BASE
})

/** Caminho interno da página pedida (segmentos em português), para o seletor de língua. */
export const caminhoAtual = cache(async (): Promise<string> => (await headers()).get(CABECALHO_CAMINHO) || '/')
