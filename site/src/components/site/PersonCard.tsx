import Link from '@/components/site/Link'
import React from 'react'

import type { Advogado } from '@/payload-types'
import { mediaURL } from '@/lib/site-data'
import { fmt } from '@/i18n/site'
import { getTextos } from '@/lib/textos'

export async function Tbd() {
  return <span className="tag-tbd">{(await getTextos()).comum.aImplementar}</span>
}

/** prioridade: a fotografia está à vista logo ao abrir (é o LCP); carrega já e à frente das outras. */
export async function Photo({ p, className, prioridade = false }: { p: Advogado; className?: string; prioridade?: boolean }) {
  const t = await getTextos()
  const foto = mediaURL(p.fotografia, 'cartao')
  if (!foto) {
    const ini = (p.nome ?? '')
      .split(' ')
      .filter((w) => w.length > 2)
      .map((w) => w[0])
      .join('')
    return (
      <div className={`photo ${className ?? ''}`} role="img" aria-label={fmt(t.equipa.fotografiaImplementar, { nome: p.nome })}>
        <span className="mono">{ini}</span>
      </div>
    )
  }
  return (
    <div className={`photo ${className ?? ''}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={foto.url}
        alt={foto.alt || fmt(t.equipa.fotografia, { nome: p.nome })}
        width={foto.width}
        height={foto.height}
        {...(prioridade ? { fetchPriority: 'high' as const } : { loading: 'lazy' as const })}
      />
    </div>
  )
}

/** nivel: o título do cartão segue a hierarquia da página (h2 logo a seguir ao h1 da lista da Equipa; h3 depois de um h2). */
export async function PersonCard({ p, nivel = 'h3', prioridade = false }: { p: Advogado; nivel?: 'h2' | 'h3'; prioridade?: boolean }) {
  const Titulo = nivel
  const t = await getTextos()
  return (
    <Link className="card" href={`/equipa/${p.slug}`}>
      <Photo p={p} prioridade={prioridade} />
      <Titulo className="h4">{p.nome}</Titulo>
      <span className="small">{p.cargo ? p.cargo : <>{t.equipa.cargoCedula} <Tbd /></>}</span>
      <span className="link card-foot">{t.equipa.verPerfil}</span>
    </Link>
  )
}
