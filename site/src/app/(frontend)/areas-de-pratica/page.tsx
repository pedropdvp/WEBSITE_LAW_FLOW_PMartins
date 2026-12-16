import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from '@/components/site/Link'
import React from 'react'

import { visiveis } from '@/fields/common'

import { AssistenteAdvogado } from '@/components/site/AssistenteAdvogado'
import { JsonLd } from '@/components/site/JsonLd'
import { CamadaFundoPagina, lerFundoPagina, secaoComFundo } from '@/components/site/FundoPagina'
import { getDadosAssistente } from '@/lib/dados-assistente'
import { areaLD, migalhasLD, metadadosPagina } from '@/lib/seo'
import { escondido, getAreas, getPagina, getTextosLista, linksEm, siteTem } from '@/lib/site-data'
import { fmt } from '@/i18n/site'
import { getTextos } from '@/lib/textos'
import { estiloTamanho, varsDistancias } from '@/lib/distancias'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTextos()
  return metadadosPagina({ titulo: t.areas.titulo, descricao: t.areas.descricao, caminho: '/areas-de-pratica' })
}

export default async function AreasPage() {
  const t = await getTextos()
  // «Visível no site» desligado no back-office: a página não abre.
  if (await escondido('/areas-de-pratica')) notFound()
  const [areas, botoesTopo, textos, comAssistente, assistente, paginaAgendamento] = await Promise.all([
    getAreas(),
    linksEm('botao-topo'),
    getTextosLista('areas-de-pratica'),
    // Funcionalidade "Assistente" (Plataforma > Plano e funcionalidades).
    siteTem('assistente'),
    getDadosAssistente(),
    // Com a página Agendamento no site, «Marcar consulta» leva as respostas para o pré-agendamento.
    getPagina('agendamento'),
  ])

  const fundo = lerFundoPagina(textos.fundo)
  return (
    <section {...secaoComFundo('sec pg-dist', fundo, varsDistancias(textos.distancias))}>
      <CamadaFundoPagina fundo={fundo} />
      <JsonLd dados={[await migalhasLD([[t.comum.inicio, '/'], [t.areas.titulo, '/areas-de-pratica']]), ...(await Promise.all(areas.map((a) => areaLD(a)))).flat()]} />
      <div className="wrap">
        <nav aria-label={t.comum.migalhas} className="crumbs">
          <ol>
            <li>
              <Link href="/">{t.comum.inicio}</Link>
            </li>
            <li aria-current="page">{t.areas.titulo}</li>
          </ol>
        </nav>
        <div className="sec-head">
          <h1 className="display">{textos.titulo}</h1>
          {textos.introducao && <p className="lead">{textos.introducao}</p>}
        </div>
        <div className="areas-com-assistente">
        <div className="grid g2 areas-lista">
          {areas.map((a) => (
            <section key={a.id} className="card area-card" aria-labelledby={`area-${a.slug}`}>
              <h2 id={`area-${a.slug}`} className="area-titulo" style={estiloTamanho(a.tamanhos?.nomeNaLista)}>
                <Link href={`/areas-de-pratica/${a.slug}`}>{a.curto || a.nome}</Link>
              </h2>
              {visiveis(a.subareas).length > 0 ? (
                <ul className="subareas">
                  {visiveis(a.subareas).map((s) => (
                    <li key={s.id ?? s.nome} style={estiloTamanho(a.tamanhos?.subareas)}>
                      {s.nome}
                      {s.detalhe && (
                        <span className="subarea-detalhe" style={estiloTamanho(a.tamanhos?.detalheSubareas)}>
                          {s.detalhe}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <p>
                  <span className="tag-tbd">{t.comum.aImplementar}</span>
                </p>
              )}
              <Link className="link card-foot" href={`/areas-de-pratica/${a.slug}`} aria-label={fmt(t.comum.saberMaisSobre, { nome: a.nome })}>
                {t.comum.saberMais}
              </Link>
            </section>
          ))}
        </div>
        {comAssistente && (
          <AssistenteAdvogado
            areas={assistente.areas}
            atendimento={assistente.atendimento}
            marcar={botoesTopo[0] ?? null}
            agendamento={paginaAgendamento ? '/agendamento' : null}
          />
        )}
        </div>
      </div>
    </section>
  )
}
