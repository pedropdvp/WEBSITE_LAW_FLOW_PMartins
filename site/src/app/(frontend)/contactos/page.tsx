import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from '@/components/site/Link'
import React from 'react'

import { FormularioContacto } from '@/components/site/FormularioContacto'
import { JsonLd } from '@/components/site/JsonLd'
import { CamadaFundoPagina, lerFundoPagina, secaoComFundo } from '@/components/site/FundoPagina'
import { migalhasLD, metadadosPagina } from '@/lib/seo'
import { MailIcon, PhoneIcon, PinIcon, WhatsappIcon } from '@/components/site/Icons'
import { escondido, getCMS, getEscritorios, getRodape, linksEm, mapLinks, telHref } from '@/lib/site-data'

import { enviarContacto } from './actions'
import { porOmissao } from '@/i18n/site'
import { textosPT } from '@/i18n/site/pt'
import { linguaAtual } from '@/lib/lingua'
import { comEscritorio, getTextos } from '@/lib/textos'

export async function generateMetadata(): Promise<Metadata> {
  const tx = await getTextos()
  return metadadosPagina({ titulo: tx.contactos.titulo, descricao: await comEscritorio(tx.contactos.descricao), caminho: '/contactos' })
}

export default async function ContactosPage() {
  const tx = await getTextos()
  // «Visível no site» desligado no back-office: a página não abre.
  if (await escondido('/contactos')) notFound()
  const payload = await getCMS()
  const [escritorios, rodape, legais, form] = await Promise.all([
    getEscritorios(),
    getRodape(),
    linksEm('rodape-legal'),
    // Só a equipa lê a configuração pela API; aqui usam-se os textos do formulário.
    payload.findGlobal({ slug: 'pagina-contactos', overrideAccess: true, locale: await linguaAtual(), fallbackLocale: 'pt' }),
  ])
  const privacidade = legais.find((l) => /privacidade/i.test(l.link))?.link ?? null
  const px = (value: number | null | undefined, fallback: number) => `${Math.max(0, Math.min(320, Number(value ?? fallback)))}px`
  const estilo = {
    '--contacto-migalhas-titulo': px(form.migalhasParaTitulo, 24), '--contacto-titulo-escritorios': px(form.tituloParaEscritorios, 32),
    '--contacto-escritorios-linha': px(form.escritoriosParaLinha, 64), '--contacto-linha-titulo': px(form.linhaParaTituloFormulario, 48),
    '--contacto-titulo-intro': px(form.tituloParaIntroducao, 12), '--contacto-intro-campos': px(form.introducaoParaCampos, 32),
    '--contacto-mensagem-consentimento': px(form.mensagemParaConsentimento, 24), '--contacto-consentimento-enviar': px(form.consentimentoParaEnviar, 24),
    '--contacto-enviar-rodape': px(form.enviarParaRodape, 64), '--contacto-linha': `${Math.max(1, Math.min(12, Number(form.espessuraLinha ?? 1)))}px`,
    '--contacto-raio': `${Math.max(0, Math.min(48, Number(form.cantoSuperiorEsquerdo ?? 4)))}px ${Math.max(0, Math.min(48, Number(form.cantoSuperiorDireito ?? 4)))}px ${Math.max(0, Math.min(48, Number(form.cantoInferiorDireito ?? 4)))}px ${Math.max(0, Math.min(48, Number(form.cantoInferiorEsquerdo ?? 4)))}px`,
  } as React.CSSProperties

  const fundo = lerFundoPagina(form.fundo)

  return (
    <section {...secaoComFundo('sec contactos-pagina', fundo, estilo)}>
      <CamadaFundoPagina fundo={fundo} />
      <JsonLd dados={await migalhasLD([[tx.comum.inicio, '/'], [tx.contactos.titulo, '/contactos']])} />
      <div className="wrap">
        <nav aria-label={tx.comum.migalhas} className="crumbs">
          <ol>
            <li>
              <Link href="/">{tx.comum.inicio}</Link>
            </li>
            <li aria-current="page">{tx.contactos.titulo}</li>
          </ol>
        </nav>
        <div className="sec-head">
          <h1 className="display">{tx.contactos.titulo}</h1>
        </div>
        <div className="grid g2">
          {escritorios.map((e) => {
            const telefones = [e.telefone, e.telefoneAlternativo].filter((t): t is string => Boolean(t))
            const linhaMorada = [e.codigoPostal, e.cidade].filter(Boolean).join(' ')
            const whatsapp = e.whatsapp?.trim()
            const whatsappDigits = whatsapp?.replace(/\D/g, '')
            return (
              <section key={e.id} className="card contacto" aria-labelledby={`esc-${e.slug}`}>
                <h2 id={`esc-${e.slug}`} className="h3 contacto-nome">
                  {e.nome}
                </h2>
                <ul className="contacto-linhas">
                  <li>
                    <PinIcon />
                    <span className="sr">{tx.contactos.morada} </span>
                    <address>
                      {e.morada}
                      <br />
                      {linhaMorada}
                      <br />
                      {tx.contactos.pais}
                    </address>
                  </li>
                  {telefones.map((t) => (
                    <li key={t}>
                      <PhoneIcon />
                      <span className="sr">{tx.contactos.telefone} </span>
                      <a href={telHref(t)}>{t}</a>
                    </li>
                  ))}
                  {whatsapp && (
                    <li>
                      <WhatsappIcon />
                      <span className="sr">{tx.contactos.whatsapp} </span>
                      {whatsappDigits ? (
                        <a href={`https://wa.me/${whatsappDigits}`} target="_blank" rel="noopener noreferrer">
                          {whatsapp}
                          <span className="sr">{tx.comum.novoSeparador}</span>
                        </a>
                      ) : (
                        <span>{whatsapp}</span>
                      )}
                    </li>
                  )}
                  {e.email && (
                    <li>
                      <MailIcon />
                      <span className="sr">{tx.contactos.email} </span>
                      <a href={`mailto:${e.email}`}>{e.email}</a>
                    </li>
                  )}
                </ul>
                <p className="mapslinks">
                  {mapLinks(`${e.morada}, ${linhaMorada}`).map((m) => (
                    <a key={m.nome} href={m.href} target="_blank" rel="noopener noreferrer" className="link">
                      {m.nome}
                      <span className="sr">{tx.comum.novoSeparador}</span>
                    </a>
                  ))}
                </p>
              </section>
            )
          })}
          {(rodape?.telefoneGeral || rodape?.emailGeral) && (
            <section className="card contacto" aria-labelledby="contacto-geral">
              <h2 id="contacto-geral" className="h3 contacto-nome">
                {tx.contactos.geral}
              </h2>
              <ul className="contacto-linhas">
                {rodape.telefoneGeral && (
                  <li>
                    <PhoneIcon />
                    <span className="sr">{tx.contactos.telefone} </span>
                    <a href={telHref(rodape.telefoneGeral)}>{rodape.telefoneGeral}</a>
                  </li>
                )}
                {rodape.emailGeral && (
                  <li>
                    <MailIcon />
                    <span className="sr">{tx.contactos.email} </span>
                    <a href={`mailto:${rodape.emailGeral}`}>{rodape.emailGeral}</a>
                  </li>
                )}
              </ul>
            </section>
          )}
        </div>
        {form.formularioVisivel !== false && (
          <section id="formulario" className="contacto-form" aria-labelledby="formulario-titulo">
            <div className="sec-head">
              <h2 id="formulario-titulo" className="h2">
                {porOmissao(form.titulo, textosPT.contactos.formTitulo, tx.contactos.formTitulo)}
              </h2>
              {form.introducao && <p>{porOmissao(form.introducao, textosPT.contactos.formIntroducao, tx.contactos.formIntroducao)}</p>}
            </div>
            <FormularioContacto acao={enviarContacto} privacidade={privacidade} camposExtra={form.camposDepoisMensagem ?? []} />
          </section>
        )}
      </div>
    </section>
  )
}
