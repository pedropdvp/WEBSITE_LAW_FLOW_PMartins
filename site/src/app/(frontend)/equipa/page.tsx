import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from '@/components/site/Link'
import React from 'react'

import { JsonLd } from '@/components/site/JsonLd'
import { CamadaFundoPagina, lerFundoPagina, secaoComFundo } from '@/components/site/FundoPagina'
import { PersonCard } from '@/components/site/PersonCard'
import { migalhasLD, metadadosPagina } from '@/lib/seo'
import { escondido, getEquipa, getTextosLista } from '@/lib/site-data'
import { comEscritorio, getTextos } from '@/lib/textos'
import { varsDistancias } from '@/lib/distancias'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTextos()
  return metadadosPagina({ titulo: t.equipa.titulo, descricao: await comEscritorio(t.equipa.descricao), caminho: '/equipa' })
}

export default async function EquipaPage() {
  const t = await getTextos()
  // «Visível no site» desligado no back-office: a página não abre.
  if (await escondido('/equipa')) notFound()
  const [equipa, textos] = await Promise.all([getEquipa(), getTextosLista('equipa')])
  const fundo = lerFundoPagina(textos.fundo)
  return (
    <section {...secaoComFundo('sec pg-dist', fundo, varsDistancias(textos.distancias))}>
      <CamadaFundoPagina fundo={fundo} />
      <JsonLd dados={await migalhasLD([[t.comum.inicio, '/'], [t.equipa.titulo, '/equipa']])} />
      <div className="wrap">
        <nav aria-label={t.comum.migalhas} className="crumbs">
          <ol>
            <li>
              <Link href="/">{t.comum.inicio}</Link>
            </li>
            <li aria-current="page">{t.equipa.titulo}</li>
          </ol>
        </nav>
        <div className="sec-head">
          {textos.titulo !== textos.seccao && <span className="kicker">{textos.seccao}</span>}
          <h1 className="display">{textos.titulo}</h1>
          {textos.introducao && <p className="lead">{textos.introducao}</p>}
        </div>
        <div className="grid g4">
          {equipa.map((p, i) => (
            <PersonCard key={p.id} p={p} nivel="h2" prioridade={i === 0} />
          ))}
        </div>
      </div>
    </section>
  )
}
