import type { Metadata } from 'next'
import Link from '@/components/site/Link'
import { notFound } from 'next/navigation'
import React from 'react'

import { visiveis } from '@/fields/common'

import { BlocosPagina } from '@/components/site/BlocosPagina'
import { JsonLd } from '@/components/site/JsonLd'
import { CamadaFundoPagina, lerFundoPagina, secaoComFundo } from '@/components/site/FundoPagina'
import { migalhasLD, metadadosPagina, textoSimples } from '@/lib/seo'
import { getPagina, getPaginaNaLingua, mediaURL } from '@/lib/site-data'
import { linguaAtual } from '@/lib/lingua'
import { LINGUA_BASE } from '@/lib/rotas'
import { getTextos } from '@/lib/textos'
import { varsDistancias } from '@/lib/distancias'

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getPagina((await params).slug)
  // Decidir o 404 já nos metadados: garante o código HTTP 404 mesmo que a
  // página venha a ser enviada por partes (streaming).
  if (!p) notFound()
  return metadadosPagina({
    titulo: p.seo?.titulo || p.titulo,
    // Sem descrição SEO: a introdução ou o início do primeiro bloco de texto.
    descricao:
      p.seo?.descricao ||
      p.introducao?.trim().slice(0, 155) ||
      textoSimples(visiveis(p.blocos).find((b) => b.blockType === 'texto')?.corpo) ||
      null,
    caminho: `/${p.slug}`,
    imagem: mediaURL(p.seo?.imagem),
  })
}

/** Páginas construídas por blocos no back-office (políticas, Sobre Nós, novas páginas). */
export default async function PaginaPage({ params }: Props) {
  const [traduzida, lingua, t] = await Promise.all([getPagina((await params).slug), linguaAtual(), getTextos()])
  if (!traduzida) notFound()
  // Página legal noutra língua, sem tradução revista por um Sócio ou Advogado: mostra-se a versão portuguesa, a única que faz fé.
  const porRever = Boolean(traduzida.paginaJuridica) && lingua !== LINGUA_BASE && !(traduzida.traducoesRevistas ?? []).includes(lingua as 'en' | 'fr' | 'es')
  const p = (porRever && (await getPaginaNaLingua(traduzida.id, LINGUA_BASE))) || traduzida

  const fundo = lerFundoPagina(p.fundo)
  return (
    <>
      {p.aImplementar && (
        <div className="tbd">
          <div className="wrap">
            <span className="tbd-chip">{t.comum.aImplementar}</span>
            <p>{t.comum.textoProvisorio}</p>
          </div>
        </div>
      )}
      <section {...secaoComFundo('sec pg-dist', fundo, varsDistancias(p.distancias))}>
        <CamadaFundoPagina fundo={fundo} />
        <JsonLd dados={await migalhasLD([[t.comum.inicio, '/'], [traduzida.titulo ?? '', `/${traduzida.slug}`]])} />
        <div className="wrap">
          <nav aria-label={t.comum.migalhas} className="crumbs">
            <ol>
              <li>
                <Link href="/">{t.comum.inicio}</Link>
              </li>
              <li aria-current="page">{p.titulo}</li>
            </ol>
          </nav>
          {porRever && (
            <p className="juridico-aviso" role="note">
              {t.juridico.aviso}
            </p>
          )}
          <div lang={porRever ? 'pt-PT' : undefined}>
            <div className={p.largura === 'larga' ? 'sec-head larga' : 'sec-head'}>
              <h1 className="display">{p.titulo}</h1>
              {p.introducao && <p className="lead">{p.introducao}</p>}
            </div>
            <div className={p.largura === 'larga' ? 'prose larga' : 'prose'}>
              <BlocosPagina blocos={p.blocos} />
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
