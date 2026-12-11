import Link from '@/components/site/Link'
import React from 'react'

import type { Artigo } from '@/payload-types'
import { destinoArtigo, tiposDeArtigo } from '@/lib/site-data'
import { dataLonga, fmt } from '@/i18n/site'
import { linguaAtual } from '@/lib/lingua'
import { getTextos } from '@/lib/textos'

/**
 * Cartão de um artigo (lista de Artigos & Publicações e páginas relacionadas).
 * "Noutro site": abre a publicação original num novo separador.
 */
export async function CartaoArtigo({ a }: { a: Artigo }) {
  const t = await getTextos()
  const destino = destinoArtigo(a)
  const autor = typeof a.autor === 'object' && a.autor ? a.autor.nome : null
  const data = dataLonga(a.publicadoEm, await linguaAtual())
  const conteudo = (
    <>
      <span className="kicker">{tiposDeArtigo(t)[a.tipo ?? ''] ?? t.artigos.artigo}</span>
      <h2 className="h4">{a.titulo}</h2>
      {a.resumo && <p className="cartao-resumo">{a.resumo}</p>}
      <span className="small cartao-meta">
        {[autor, data, destino.externo && a.fonte ? fmt(t.artigos.em, { fonte: a.fonte }) : null].filter(Boolean).join(' · ')}
      </span>
      <span className="link card-foot">
        {destino.externo ? t.artigos.lerOriginal : t.artigos.lerArtigo}
        {destino.externo && <span className="sr">{t.comum.novoSeparador}</span>}
      </span>
    </>
  )
  return destino.externo ? (
    <a className="card cartao-artigo" href={destino.href} target="_blank" rel="noopener noreferrer">
      {conteudo}
    </a>
  ) : (
    <Link className="card cartao-artigo" href={destino.href}>
      {conteudo}
    </Link>
  )
}
