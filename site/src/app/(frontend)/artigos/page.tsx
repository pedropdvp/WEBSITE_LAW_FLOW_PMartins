import type { Metadata } from 'next'
import Link from '@/components/site/Link'
import { notFound } from 'next/navigation'
import React from 'react'

import { CartaoArtigo } from '@/components/site/CartaoArtigo'
import { JsonLd } from '@/components/site/JsonLd'
import { CamadaFundoPagina, lerFundoPagina, secaoComFundo } from '@/components/site/FundoPagina'
import { migalhasLD, metadadosPagina } from '@/lib/seo'
import { escondido, getAreas, getArtigos, getEquipa, getTextosLista, siteTem, tiposDeArtigo } from '@/lib/site-data'
import { fmt } from '@/i18n/site'
import { comEscritorio, getTextos } from '@/lib/textos'
import { varsDistancias } from '@/lib/distancias'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTextos()
  return metadadosPagina({ titulo: t.artigos.titulo, descricao: await comEscritorio(t.artigos.descricao), caminho: '/artigos' })
}

type Props = { searchParams: Promise<{ tipo?: string; area?: string; autor?: string }> }

const idDe = (v: unknown) => (v && typeof v === 'object' ? (v as { id: number | string }).id : v)

/**
 * Artigos & Publicações: lista com filtros por formato, área e autor (como no
 * protótipo). Os filtros são um formulário normal (funcionam sem JavaScript) e
 * ficam no endereço, para se poderem partilhar.
 */
export default async function ArtigosPage({ searchParams }: Props) {
  const t = await getTextos()
  // «Visível no site» desligado no back-office: a página não abre.
  if (await escondido('/artigos')) notFound()
  // Funcionalidade "Artigos" desligada em Plataforma > Plano e funcionalidades.
  if (!(await siteTem('artigos'))) notFound()
  const filtros = await searchParams
  const [todos, areas, equipa, textos] = await Promise.all([getArtigos(), getAreas(), getEquipa(), getTextosLista('artigos')])
  const artigos = todos.filter(
    (a) =>
      (!filtros.tipo || a.tipo === filtros.tipo) &&
      (!filtros.area || (a.areas ?? []).some((x) => String(idDe(x)) === filtros.area)) &&
      (!filtros.autor || String(idDe(a.autor)) === filtros.autor),
  )
  const filtrado = Boolean(filtros.tipo || filtros.area || filtros.autor)

  const fundo = lerFundoPagina(textos.fundo)
  return (
    <section {...secaoComFundo('sec pg-dist', fundo, varsDistancias(textos.distancias))}>
      <CamadaFundoPagina fundo={fundo} />
      <JsonLd dados={await migalhasLD([[t.comum.inicio, '/'], [t.artigos.titulo, '/artigos']])} />
      <div className="wrap">
        <nav aria-label={t.comum.migalhas} className="crumbs">
          <ol>
            <li>
              <Link href="/">{t.comum.inicio}</Link>
            </li>
            <li aria-current="page">{t.artigos.titulo}</li>
          </ol>
        </nav>
        <div className="sec-head">
          {textos.titulo !== textos.seccao && <span className="kicker">{textos.seccao}</span>}
          <h1 className="display">{textos.titulo}</h1>
          {textos.introducao && <p className="lead">{textos.introducao}</p>}
        </div>

        {todos.length > 0 && (
          <form className="filtros" method="get" role="search" aria-label={t.artigos.filtrar}>
            <div className="campo">
              <label htmlFor="f-tipo">{t.artigos.formato}</label>
              <select className="input" id="f-tipo" name="tipo" defaultValue={filtros.tipo ?? ''}>
                <option value="">{t.artigos.todos}</option>
                {Object.entries(tiposDeArtigo(t)).map(([v, nome]) => (
                  <option key={v} value={v}>
                    {nome}
                  </option>
                ))}
              </select>
            </div>
            <div className="campo">
              <label htmlFor="f-area">{t.artigos.area}</label>
              <select className="input" id="f-area" name="area" defaultValue={filtros.area ?? ''}>
                <option value="">{t.artigos.todas}</option>
                {areas.map((a) => (
                  <option key={a.id} value={String(a.id)}>
                    {a.curto || a.nome}
                  </option>
                ))}
              </select>
            </div>
            <div className="campo">
              <label htmlFor="f-autor">{t.artigos.autor}</label>
              <select className="input" id="f-autor" name="autor" defaultValue={filtros.autor ?? ''}>
                <option value="">{t.artigos.todos}</option>
                {equipa.map((p) => (
                  <option key={p.id} value={String(p.id)}>
                    {p.nome}
                  </option>
                ))}
              </select>
            </div>
            <div className="filtros-acoes">
              <button type="submit" className="btn btn-primary" data-botao="artigos-filtrar">
                {t.artigos.botaoFiltrar}
              </button>
              {filtrado && (
                <Link className="btn btn-secondary" data-botao="artigos-limpar" href="/artigos">
                  {t.artigos.limpar}
                </Link>
              )}
            </div>
          </form>
        )}

        <p className="sr" role="status">
          {artigos.length === 1 ? t.artigos.contagem1 : fmt(t.artigos.contagem, { n: artigos.length })}
        </p>
        {artigos.length > 0 ? (
          <div className="grid g3">
            {artigos.map((a) => (
              <CartaoArtigo key={a.id} a={a} />
            ))}
          </div>
        ) : (
          <p className="lead vazio">
            {filtrado ? (
              <>
                {t.artigos.semResultados} <Link href="/artigos">{t.artigos.verTodos}</Link>.
              </>
            ) : (
              t.artigos.semArtigos
            )}
          </p>
        )}
      </div>
    </section>
  )
}
