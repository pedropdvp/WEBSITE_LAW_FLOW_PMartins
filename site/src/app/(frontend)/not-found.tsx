import Link from '@/components/site/Link'
import React from 'react'

import { BotoesLinks } from '@/components/site/BotoesLinks'
import { CamadaFundoPagina, lerFundoPagina, secaoComFundo } from '@/components/site/FundoPagina'
import { getAreas, getFundosTextos, linksEm } from '@/lib/site-data'
import { getTextos } from '@/lib/textos'

/** Página 404 do plano: mensagem simples, ligações para as áreas e marcação. */
export default async function NotFound() {
  const t = await getTextos()
  const [areas, botoes, fundos] = await Promise.all([getAreas(), linksEm('botoes-404'), getFundosTextos()])
  const fundo = lerFundoPagina(fundos.erros)
  return (
    <section {...secaoComFundo('sec', fundo)}>
      <CamadaFundoPagina fundo={fundo} />
      <div className="wrap">
        <div className="sec-head">
          <span className="kicker">{t.erros.kicker404}</span>
          <h1 className="display">{t.erros.titulo404}</h1>
          <p className="lead">{t.erros.texto404}</p>
        </div>
        <ul className="nf-areas">
          {areas.map((a) => (
            <li key={a.id}>
              <Link href={`/areas-de-pratica/${a.slug}`}>{a.nome}</Link>
            </li>
          ))}
        </ul>
        <BotoesLinks botoes={botoes} botao="pagina-404" />
      </div>
    </section>
  )
}
