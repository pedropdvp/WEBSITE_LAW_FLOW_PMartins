import { RichText } from '@payloadcms/richtext-lexical/react'
import type { Metadata } from 'next'
import Link from '@/components/site/Link'
import { notFound } from 'next/navigation'
import React from 'react'

import { visiveis } from '@/fields/common'

import { CartaoArtigo } from '@/components/site/CartaoArtigo'
import { JsonLd } from '@/components/site/JsonLd'
import { CamadaFundoPagina, lerFundoPagina, secaoComFundo } from '@/components/site/FundoPagina'
import { LinkSitio } from '@/components/site/LinkSitio'
import { PersonCard } from '@/components/site/PersonCard'
import type { Advogado } from '@/payload-types'
import { estiloTamanho, varsDistancias } from '@/lib/distancias'
import { areaLD, migalhasLD, metadadosPagina, textoSimples } from '@/lib/seo'
import { escondido, getArea, getArtigos, linksEm } from '@/lib/site-data'
import { getTextos } from '@/lib/textos'

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const a = await getArea((await params).slug)
  if (!a) notFound()
  return metadadosPagina({
    titulo: a.seo?.titulo || a.nome,
    descricao: a.seo?.descricao || a.resposta || a.frase || textoSimples(a.descricao),
    caminho: `/areas-de-pratica/${a.slug}`,
  })
}

/**
 * Página de uma área de prática (plano: uma por área): o que cobre, subáreas,
 * advogados responsáveis, perguntas frequentes e artigos da área. Só mostra
 * o que está publicado e visível; sem descrição, a etiqueta "A implementar".
 */
export default async function AreaPage({ params }: Props) {
  const t = await getTextos()
  // «Visível no site» desligado no back-office: a página não abre.
  if (await escondido('/areas-de-pratica')) notFound()
  const [a, artigos, botoesTopo] = await Promise.all([getArea((await params).slug), getArtigos(), linksEm('botao-topo')])
  if (!a) notFound()
  // «Visível em Início / Áreas de Prática / [esta área]»: independente da lista geral.
  const subareas = (a.subareas ?? []).filter((s) => s.visivelNaArea !== false)
  const tam = a.tamanhos ?? {}
  const faq = visiveis(a.faq)
  const responsaveis = (a.responsaveis ?? []).filter(
    (p): p is Advogado => typeof p === 'object' && p !== null && (p as Advogado).visivel !== false && (p as { _status?: string })._status !== 'draft',
  )
  const daArea = artigos.filter((x) => (x.areas ?? []).some((y) => (typeof y === 'object' && y ? y.id : y) === a.id)).slice(0, 3)
  const marcar = botoesTopo[0]
  const fundo = lerFundoPagina(a.fundo)

  return (
    <article {...secaoComFundo('sec pg-area', fundo, varsDistancias(a.distancias))}>
      <CamadaFundoPagina fundo={fundo} />
      <JsonLd dados={await areaLD(a, true)} />
      <JsonLd dados={await migalhasLD([[t.comum.inicio, '/'], [t.areas.titulo, '/areas-de-pratica'], [a.nome ?? '', `/areas-de-pratica/${a.slug}`]])} />
      <div className="wrap">
        <nav aria-label={t.comum.migalhas} className="crumbs">
          <ol>
            <li>
              <Link href="/">{t.comum.inicio}</Link>
            </li>
            <li>
              <Link href="/areas-de-pratica">{t.areas.titulo}</Link>
            </li>
            <li aria-current="page">{a.nome}</li>
          </ol>
        </nav>

        <header className="sec-head area-cabecalho">
          <span className="kicker">{t.areas.kicker}</span>
          <h1 className="display" style={estiloTamanho(tam.nome)}>
            {a.nome}
          </h1>
          {(a.resposta || a.frase) && (
            <p className="lead" style={estiloTamanho(tam.resposta)}>
              {a.resposta || a.frase}
            </p>
          )}
          {marcar && (
            <p className="area-marcar">
              <LinkSitio className="btn btn-primary" data-botao="area-marcar" href={marcar.link}>
                {marcar.rotulo}
              </LinkSitio>
            </p>
          )}
        </header>

        <div className="area-corpo">
          <div className="area-principal">
            <section aria-labelledby="area-descricao">
              <h2 id="area-descricao" className="h3 area-titulo-ajudar" style={estiloTamanho(tam.tituloComoAjudar)}>
                {a.tituloComoAjudar?.trim() || t.areas.comoAjudar}
              </h2>
              {a.descricao ? (
                <div className="prose area-texto" style={estiloTamanho(tam.descricao)}>
                  <RichText data={a.descricao} />
                </div>
              ) : (
                <p>
                  <span className="tag-tbd">{t.comum.aImplementar}</span>
                </p>
              )}
            </section>

            {faq.length > 0 && (
              <section className="faq area-faq" aria-labelledby="area-faq">
                <h2 id="area-faq" className="h3">
                  {t.areas.faq}
                </h2>
                {faq.map((q) => (
                  <details key={q.id ?? q.pergunta}>
                    <summary style={estiloTamanho(tam.perguntas)}>{q.pergunta}</summary>
                    <p style={estiloTamanho(tam.respostasFaq)}>{q.resposta}</p>
                  </details>
                ))}
              </section>
            )}
          </div>

          {subareas.length > 0 && (
            <aside className="card area-card area-subareas" aria-labelledby="area-subareas">
              <h2 id="area-subareas" className="area-titulo">
                {t.areas.subareas}
              </h2>
              <ul className="subareas">
                {subareas.map((s) => (
                  <li key={s.id ?? s.nome} style={estiloTamanho(tam.subareas)}>
                    {s.nome}
                    {s.detalhe && (
                      <span className="subarea-detalhe" style={estiloTamanho(tam.detalheSubareas)}>
                        {s.detalhe}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </aside>
          )}
        </div>

        {responsaveis.length > 0 && (
          <section className="area-bloco area-bloco--equipa" aria-labelledby="area-equipa">
            <h2 id="area-equipa" className="h3">
              {t.areas.responsaveis}
            </h2>
            <div className="grid g4">
              {responsaveis.map((p) => (
                <PersonCard key={p.id} p={p} />
              ))}
            </div>
          </section>
        )}

        {daArea.length > 0 && (
          <section className="area-bloco area-bloco--artigos" aria-labelledby="area-artigos">
            <h2 id="area-artigos" className="h3">
              {t.areas.artigosRelacionados}
            </h2>
            <div className="grid g3">
              {daArea.map((x) => (
                <CartaoArtigo key={x.id} a={x} />
              ))}
            </div>
          </section>
        )}

        <p className="area-voltar">
          <Link className="link" href="/areas-de-pratica">
            ← Todas as áreas de prática
          </Link>
        </p>
      </div>
    </article>
  )
}
