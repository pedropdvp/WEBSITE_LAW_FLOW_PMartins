import type { Metadata } from 'next'
import Link from '@/components/site/Link'
import { notFound } from 'next/navigation'
import React from 'react'

import { BlocosPagina } from '@/components/site/BlocosPagina'
import { JsonLd } from '@/components/site/JsonLd'
import { CamadaFundoPagina, lerFundoPagina, secaoComFundo } from '@/components/site/FundoPagina'
import { PreAgendamento } from '@/components/site/PreAgendamento'
import { getDadosAssistente } from '@/lib/dados-assistente'
import { migalhasLD, metadadosPagina } from '@/lib/seo'
import { getPagina, linksEm, mediaURL } from '@/lib/site-data'

import { enviarPreAgendamento } from './actions'
import { getTextos } from '@/lib/textos'
import { varsDistancias } from '@/lib/distancias'

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }

export async function generateMetadata(): Promise<Metadata> {
  const [p, t] = await Promise.all([getPagina('agendamento'), getTextos()])
  if (!p) notFound()
  return metadadosPagina({
    titulo: p.seo?.titulo || p.titulo,
    descricao: p.seo?.descricao || p.introducao?.trim().slice(0, 155) || t.agendamento.descricao,
    caminho: '/agendamento',
    imagem: mediaURL(p.seo?.imagem),
  })
}

const um = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? null

/**
 * Agendamento: os textos e blocos da página (Menus > Agendamentos) e o
 * pré-agendamento. Quem vem do Assistente traz as respostas no endereço
 * (?area=…&em-nome-de=…&atendimento=…) e não as repete.
 */
export default async function AgendamentoPage({ searchParams }: Props) {
  const t = await getTextos()
  const [p, { areas, atendimento }, legais, q] = await Promise.all([getPagina('agendamento'), getDadosAssistente(), linksEm('rodape-legal'), searchParams])
  if (!p) notFound()
  const privacidade = legais.find((l) => /privacidade/i.test(l.link))?.link ?? null

  // Só valem respostas que o site oferece; o resto fica por responder.
  const area = areas.find((a) => a.slug === um(q.area))
  const quem = um(q['em-nome-de'])
  const onde = um(q.atendimento)
  const iniciais = {
    assunto: area ? String(area.id) : null,
    quem: quem === 'particular' || quem === 'empresa' ? quem : null,
    onde: atendimento.some((o) => o.valor === onde) ? onde : null,
  }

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
        <JsonLd dados={await migalhasLD([[t.comum.inicio, '/'], [p.titulo ?? '', '/agendamento']])} />
        <div className="wrap">
          <nav aria-label={t.comum.migalhas} className="crumbs">
            <ol>
              <li>
                <Link href="/">{t.comum.inicio}</Link>
              </li>
              <li aria-current="page">{p.titulo}</li>
            </ol>
          </nav>
          <div className={p.largura === 'larga' ? 'sec-head larga' : 'sec-head'}>
            <h1 className="display">{p.titulo}</h1>
            {p.introducao && <p className="lead">{p.introducao}</p>}
          </div>
          <div className={p.largura === 'larga' ? 'prose larga' : 'prose'}>
            <BlocosPagina blocos={p.blocos} />
          </div>
          <PreAgendamento acao={enviarPreAgendamento} areas={areas} atendimento={atendimento} iniciais={iniciais} privacidade={privacidade} />
        </div>
      </section>
    </>
  )
}
