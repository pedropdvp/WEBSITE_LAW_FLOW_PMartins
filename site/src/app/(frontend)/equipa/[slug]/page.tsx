import { RichText } from '@payloadcms/richtext-lexical/react'
import type { Metadata } from 'next'
import Link from '@/components/site/Link'
import { notFound } from 'next/navigation'
import React from 'react'

import { JsonLd } from '@/components/site/JsonLd'
import { CamadaFundoPagina, lerFundoPagina, secaoComFundo } from '@/components/site/FundoPagina'
import { LinkSitio } from '@/components/site/LinkSitio'
import { Photo, Tbd } from '@/components/site/PersonCard'
import { migalhasLD, metadadosPagina, pessoaLD } from '@/lib/seo'
import { escondido, getAdvogado, linksEm, mediaURL } from '@/lib/site-data'
import { fmt } from '@/i18n/site'
import { comEscritorio, getTextos } from '@/lib/textos'

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getAdvogado((await params).slug)
  if (!p) notFound()
  const t = await getTextos()
  return metadadosPagina({
    titulo: p.seo?.titulo || p.nome,
    descricao: p.seo?.descricao || `${p.nome}${p.cargo ? `, ${p.cargo}` : ''}. ${await comEscritorio(t.equipa.perfil)}`,
    caminho: `/equipa/${p.slug}`,
    imagem: mediaURL(p.seo?.imagem) ?? mediaURL(p.fotografia, 'cartao'),
    tipo: 'profile',
  })
}

export default async function AdvogadoPage({ params }: Props) {
  const t = await getTextos()
  // «Visível no site» desligado no back-office: a página não abre.
  if (await escondido('/equipa')) notFound()
  const [p, botoesTopo] = await Promise.all([getAdvogado((await params).slug), linksEm('botao-topo')])
  if (!p) notFound()
  // Marcação: o mesmo destino do botão "Marcar consulta" do topo (Links).
  const marcar = botoesTopo[0]?.link ?? '/contactos#formulario'
  // Só os escritórios visíveis no site chegam aqui como objetos.
  const escritorios = (p.escritorios ?? []).flatMap((e) => (typeof e === 'object' && e ? [e.nome] : []))
  const primeiro = (p.nome ?? '').split(' ')[0]
  const fundo = lerFundoPagina(p.fundo)

  return (
    <section {...secaoComFundo('sec', fundo)}>
      <CamadaFundoPagina fundo={fundo} />
      <JsonLd dados={await pessoaLD(p, mediaURL(p.fotografia, 'cartao')?.url)} />
      <JsonLd dados={await migalhasLD([[t.comum.inicio, '/'], [t.equipa.titulo, '/equipa'], [p.nome ?? '', `/equipa/${p.slug}`]])} />
      <div className="wrap">
        <nav aria-label={t.comum.migalhas} className="crumbs">
          <ol>
            <li>
              <Link href="/">{t.comum.inicio}</Link>
            </li>
            <li>
              <Link href="/equipa">{t.equipa.titulo}</Link>
            </li>
            <li aria-current="page">{p.nome}</li>
          </ol>
        </nav>
        <div className="two">
          <div className="aside">
            <Photo p={p} className="profile-photo" prioridade />
            <LinkSitio className="btn btn-primary" data-botao="advogado-marcar" href={marcar}>
              {fmt(t.equipa.marcarCom, { nome: primeiro })}
            </LinkSitio>
          </div>
          <div>
            <span className="kicker">{t.equipa.advogado}</span>
            <h1 className="display">{p.nome}</h1>
            <dl className="facts">
              <dt>{t.equipa.cargo}</dt>
              <dd>{p.cargo || <Tbd />}</dd>
              <dt>{t.equipa.cedula}</dt>
              <dd>{p.cedula || <Tbd />}</dd>
              <dt>{escritorios.length > 1 ? t.equipa.escritorios : t.equipa.escritorio}</dt>
              <dd>{escritorios.length ? escritorios.join(' · ') : <Tbd />}</dd>
            </dl>
            <h2 className="h3">{t.equipa.percurso}</h2>
            {p.biografia ? (
              <div className="prose">
                <RichText data={p.biografia} />
              </div>
            ) : (
              <p>
                <Tbd />
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
