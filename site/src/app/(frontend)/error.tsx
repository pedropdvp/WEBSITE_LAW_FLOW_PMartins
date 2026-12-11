'use client'

import Link from '@/components/site/Link'
import React from 'react'
import { useTextos } from '@/components/site/Lingua'
import { fmt } from '@/i18n/site'

/** Código de referência do erro (o detalhe fica só no registo do servidor). */
const referencia = (error: unknown) =>
  error && typeof error === 'object' && 'digest' in error && typeof error.digest === 'string' ? error.digest : null

/**
 * Página de erro do site. Nunca mostra detalhes técnicos ao visitante; dá
 * apenas um código de referência para o apoio técnico encontrar o erro.
 */
export default function Erro({ error, retry }: { error: unknown; retry: () => void }) {
  const t = useTextos()
  const codigo = referencia(error)
  return (
    <section className="sec">
      <div className="wrap">
        <div className="sec-head">
          <span className="kicker">{t.erros.kicker}</span>
          <h1 className="display">{t.erros.titulo}</h1>
          <p className="lead">{t.erros.texto}</p>
          {codigo && <p className="small">{fmt(t.erros.referencia, { codigo })}</p>}
        </div>
        <div className="hero-ctas">
          <button type="button" className="btn btn-primary" data-botao="erro-repetir" onClick={() => retry()}>
            {t.erros.tentarNovamente}
          </button>
          <Link className="btn btn-secondary" data-botao="erro-inicio" href="/">
            {t.comum.voltarInicio}
          </Link>
        </div>
      </div>
    </section>
  )
}
