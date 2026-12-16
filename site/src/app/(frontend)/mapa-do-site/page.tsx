import type { Metadata } from 'next'
import Link from '@/components/site/Link'
import React from 'react'

import { JsonLd } from '@/components/site/JsonLd'
import { CamadaFundoPagina, lerFundoPagina, secaoComFundo } from '@/components/site/FundoPagina'
import { LinkSitio } from '@/components/site/LinkSitio'
import { migalhasLD, metadadosPagina } from '@/lib/seo'
import { getAreas, getEquipa, getEscritorios, getFundosTextos, getPaginasVisiveis, linksEm } from '@/lib/site-data'
import { fmt } from '@/i18n/site'
import { comEscritorio, getTextos } from '@/lib/textos'

export const generateMetadata = (): Promise<Metadata> =>
  getTextos().then(async (t) => metadadosPagina({ titulo: t.mapa.titulo, descricao: await comEscritorio(t.mapa.descricao), caminho: '/mapa-do-site' }))

/**
 * Mapa do site em HTML: as entradas do menu do topo (com os advogados por
 * baixo de Equipa, as áreas por baixo de Áreas de Prática e os escritórios por
 * baixo de Contactos), as restantes páginas visíveis e a informação legal.
 * Tudo vem do back-office, por isso acompanha o que está visível no site.
 */
export default async function MapaDoSite() {
  const t = await getTextos()
  const [menu, legais, paginas, equipa, areas, escritorios, fundos] = await Promise.all([
    linksEm('menu-topo'),
    linksEm('rodape-legal'),
    getPaginasVisiveis(),
    getEquipa(),
    getAreas(),
    getEscritorios(),
    getFundosTextos(),
  ])
  const fundo = lerFundoPagina(fundos.mapa)
  const noMenu = new Set([...menu, ...legais].map((l) => l.link))
  const outras = paginas.filter((p) => !noMenu.has(`/${p.slug}`))

  const filhos: Record<string, { href: string; nome: string }[]> = {
    '/equipa': equipa.map((p) => ({ href: `/equipa/${p.slug}`, nome: p.nome ?? '' })),
    '/areas-de-pratica': areas.map((a) => ({ href: `/areas-de-pratica/${a.slug}`, nome: a.nome ?? '' })),
    '/contactos': escritorios.map((e) => ({ href: '/contactos', nome: fmt(t.contactos.escritorioDe, { nome: e.nome }) })),
  }

  return (
    <section {...secaoComFundo('sec', fundo)}>
      <CamadaFundoPagina fundo={fundo} />
      <JsonLd dados={await migalhasLD([[t.comum.inicio, '/'], [t.mapa.titulo, '/mapa-do-site']])} />
      <div className="wrap">
        <nav aria-label={t.comum.migalhas} className="crumbs">
          <ol>
            <li>
              <Link href="/">{t.comum.inicio}</Link>
            </li>
            <li aria-current="page">{t.mapa.titulo}</li>
          </ol>
        </nav>
        <div className="sec-head">
          <span className="kicker">{t.mapa.navegacao}</span>
          <h1 className="display">{t.mapa.titulo}</h1>
        </div>
        <ul className="mapa">
          {menu.map((l) => (
            <li key={l.id}>
              <LinkSitio href={l.link}>{l.rotulo}</LinkSitio>
              {filhos[l.link]?.length ? (
                <ul>
                  {filhos[l.link].map((f) => (
                    <li key={f.nome}>
                      <Link href={f.href}>{f.nome}</Link>
                    </li>
                  ))}
                </ul>
              ) : null}
            </li>
          ))}
          {outras.map((p) => (
            <li key={p.id}>
              <Link href={`/${p.slug}`}>{p.titulo ?? p.slug}</Link>
            </li>
          ))}
          {legais.length > 0 && (
            <li>
              <span className="kicker">{t.mapa.legal}</span>
              <ul>
                {legais.map((l) => (
                  <li key={l.id}>
                    <LinkSitio href={l.link}>{l.rotulo}</LinkSitio>
                  </li>
                ))}
              </ul>
            </li>
          )}
        </ul>
      </div>
    </section>
  )
}
