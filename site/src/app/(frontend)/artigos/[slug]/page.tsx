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
import { artigoLD, migalhasLD, metadadosPagina, textoSimples } from '@/lib/seo'
import { escondido, getArtigo, getArtigos, linksEm, mediaURL, tiposDeArtigo } from '@/lib/site-data'
import { dataLonga, fmt } from '@/i18n/site'
import { linguaAtual } from '@/lib/lingua'
import { getTextos } from '@/lib/textos'

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const a = await getArtigo((await params).slug)
  if (!a) notFound()
  return metadadosPagina({
    titulo: a.seo?.titulo || a.titulo,
    descricao: a.seo?.descricao || a.resumo || textoSimples(a.conteudo),
    caminho: `/artigos/${a.slug}`,
    imagem: mediaURL(a.seo?.imagem) ?? mediaURL(a.imagem, 'largo'),
    tipo: 'article',
  })
}

/**
 * Um artigo: tipo, título, autor, datas, áreas, texto (com as ligações que o
 * autor pôs), PDF, ligações úteis e, se foi publicado noutro site, a ligação
 * para a publicação original. Nota deontológica: informação geral.
 */
export default async function ArtigoPage({ params }: Props) {
  const [t, lingua] = await Promise.all([getTextos(), linguaAtual()])
  // «Visível no site» desligado no back-office: a página não abre.
  if (await escondido('/artigos')) notFound()
  const [a, todos, botoesTopo] = await Promise.all([getArtigo((await params).slug), getArtigos(), linksEm('botao-topo')])
  if (!a) notFound()
  const autor = typeof a.autor === 'object' && a.autor ? a.autor : null
  const areas = (a.areas ?? []).flatMap((x) => (typeof x === 'object' && x ? [x] : []))
  const imagem = mediaURL(a.imagem, 'largo')
  const pdf = mediaURL(a.ficheiro)
  const ligacoes = visiveis(a.ligacoes)
  const idsAreas = new Set(areas.map((x) => x.id))
  const relacionados = todos
    .filter((o) => o.id !== a.id && (o.areas ?? []).some((x) => idsAreas.has(typeof x === 'object' && x ? x.id : (x as number))))
    .slice(0, 3)
  const marcar = botoesTopo[0]
  const fundo = lerFundoPagina(a.fundo)

  return (
    <article {...secaoComFundo('sec', fundo)}>
      <CamadaFundoPagina fundo={fundo} />
      <JsonLd dados={await artigoLD(a, imagem?.url)} />
      <JsonLd dados={await migalhasLD([[t.comum.inicio, '/'], [t.artigos.titulo, '/artigos'], [a.titulo ?? '', `/artigos/${a.slug}`]])} />
      <div className="wrap artigo">
        <nav aria-label={t.comum.migalhas} className="crumbs">
          <ol>
            <li>
              <Link href="/">{t.comum.inicio}</Link>
            </li>
            <li>
              <Link href="/artigos">{t.artigos.titulo}</Link>
            </li>
            <li aria-current="page">{a.titulo}</li>
          </ol>
        </nav>

        <header className="artigo-cabecalho">
          <span className="kicker">{tiposDeArtigo(t)[a.tipo ?? ''] ?? t.artigos.artigo}</span>
          <h1 className="display">{a.titulo}</h1>
          {a.resumo && <p className="lead">{a.resumo}</p>}
          <p className="artigo-meta">
            {autor && (
              <>
                {t.artigos.por} <Link href={`/equipa/${autor.slug}`}>{autor.nome}</Link>
              </>
            )}
            {a.publicadoEm && (
              <>
                {autor ? ' · ' : ''}
                <time dateTime={a.publicadoEm}>{dataLonga(a.publicadoEm, lingua)}</time>
              </>
            )}
            {a.revistoEm && (
              <>
                {' · '}{t.artigos.revistoA} <time dateTime={a.revistoEm}>{dataLonga(a.revistoEm, lingua)}</time>
              </>
            )}
            {a.fonte && <> · {fmt(t.artigos.publicadoEm, { fonte: a.fonte })}</>}
          </p>
          {a.diploma && <p className="small">{t.artigos.diploma} {a.diploma}</p>}
          {areas.length > 0 && (
            <ul className="chips" aria-label={t.artigos.areasPratica}>
              {areas.map((x) => (
                <li key={x.id}>
                  <Link className="chip" href={`/areas-de-pratica/${x.slug}`}>
                    {x.curto || x.nome}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </header>

        {imagem && (
          <figure className="artigo-imagem">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={imagem.url} alt={imagem.alt} width={imagem.width} height={imagem.height} />
          </figure>
        )}

        {a.conteudo && (
          <div className="prose artigo-texto">
            <RichText data={a.conteudo} />
          </div>
        )}

        {(a.linkExterno || pdf) && (
          <div className="artigo-acoes">
            {a.linkExterno && (
              <a className="btn btn-primary" data-botao="artigo-original" href={a.linkExterno} target="_blank" rel="noopener noreferrer">
                {t.artigos.lerOriginalBotao}{a.fonte ? ` (${a.fonte})` : ''}
                <span className="sr">{t.comum.novoSeparador}</span>
              </a>
            )}
            {pdf && (
              <a className="btn btn-secondary" data-botao="artigo-pdf" href={pdf.url} download>
                {t.artigos.descarregarPdf}
              </a>
            )}
          </div>
        )}

        {ligacoes.length > 0 && (
          <section className="artigo-ligacoes" aria-labelledby="ligacoes-titulo">
            <h2 id="ligacoes-titulo" className="h4">
              {t.artigos.ligacoes}
            </h2>
            <ul>
              {ligacoes.map((l) => (
                <li key={l.id ?? l.url}>
                  <LinkSitio className="link" href={(l.url ?? '').trim()}>
                    {l.texto}
                  </LinkSitio>
                </li>
              ))}
            </ul>
          </section>
        )}

        <aside className="artigo-nota">
          <p className="small">
            {t.artigos.aviso}
          </p>
          {marcar && (
            <LinkSitio className="btn btn-secondary" data-botao="artigo-marcar" href={marcar.link}>
              {marcar.rotulo}
            </LinkSitio>
          )}
        </aside>

        {relacionados.length > 0 && (
          <section className="artigo-relacionados" aria-labelledby="relacionados-titulo">
            <h2 id="relacionados-titulo" className="h3">
              {t.artigos.relacionados}
            </h2>
            <div className="grid g3">
              {relacionados.map((o) => (
                <CartaoArtigo key={o.id} a={o} />
              ))}
            </div>
          </section>
        )}
      </div>
    </article>
  )
}
