import React from 'react'

import { LinkSitio } from './LinkSitio'
import { MenuLinks } from './MenuLinks'
import type { Escritorio, Rodape, Fundo } from '@/payload-types'
import { fundoRodape } from '@/lib/fundo'
import { varsLetraRodape } from '@/lib/letra-rodape'
import { mediaURL, type LinkSite, type RedeSocial, telHref } from '@/lib/site-data'
import { porOmissao } from '@/i18n/site'
import { textosPT } from '@/i18n/site/pt'
import { getTextos } from '@/lib/textos'
import { logotiposDoRodape } from '@/lib/logotipo'

/**
 * Ícones das redes sociais no rodapé: 20 × 20 px, numa só cor (a do texto).
 * Uma rede "Personalizada" mostra o logotipo carregado em Links, à mesma medida.
 */
const TRACO = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
const ICONES: Record<Exclude<RedeSocial, 'personalizada'>, React.ReactNode> = {
  linkedin: (
    <path
      fill="currentColor"
      d="M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z"
    />
  ),
  facebook: <path {...TRACO} d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />,
  instagram: (
    <g {...TRACO}>
      <rect x="2" y="2" width="20" height="20" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <path d="M17.5 6.5h.01" />
    </g>
  ),
  tiktok: <path {...TRACO} d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5M14 3c.6 2.6 2.6 4.4 5 4.6" />,
  youtube: (
    <g {...TRACO}>
      <path d="M2.5 17a24 24 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49 49 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24 24 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49 49 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
      <path d="m10 15 5-3-5-3z" />
    </g>
  ),
  x: <path {...TRACO} d="M4 4l16 16M20 4 4 20" />,
}

function RedeIcone({ rede, icone }: { rede?: RedeSocial | null; icone?: { url: string; alt: string } | null }) {
  if (rede === 'personalizada') {
    // eslint-disable-next-line @next/next/no-img-element
    return icone ? <img className="rede-icone" src={icone.url} alt="" width={20} height={20} loading="lazy" /> : null
  }
  if (!rede) return null
  return (
    <svg className="rede-icone" viewBox="0 0 24 24" aria-hidden="true" width="20" height="20">
      {ICONES[rede]}
    </svg>
  )
}

/**
 * Rodapé, pela ordem pedida pelo escritório: logotipos, contactos, ligações
 * legais, redes sociais, menu e ©. Os links vêm de Links no back-office
 * (informação legal, redes sociais e menu do rodapé).
 */
function fundoDoRodape(rodape: Rodape | null | undefined, fundo: Fundo | null | undefined) {
  const tipo = rodape?.fundoTipo
  return fundoRodape(
    {
      tipo,
      corClaro: rodape?.fundoCorClaro,
      corEscuro: rodape?.fundoCorEscuro,
      posicao: rodape?.fundoPosicao,
      veu: rodape?.fundoVeu,
    },
    fundo,
    mediaURL(tipo === 'hero' ? fundo?.fotografia : rodape?.fundoFotografia, 'largo'),
  )
}

export async function Footer({
  rodape,
  escritorios,
  menu,
  legais,
  redes,
  denominacao,
  fundo,
}: {
  rodape: Rodape | null
  escritorios: Escritorio[]
  menu: LinkSite[]
  legais: LinkSite[]
  redes: LinkSite[]
  denominacao: string
  fundo?: Fundo | null
}) {
  const t = await getTextos()
  // Barra de logotipos (Definições › Rodapé, até 6).
  const logos = logotiposDoRodape(rodape)
  const espacamentoLogotiposRaw = rodape?.espacamentoLogotipos
  const espacamentoLogotipos =
    typeof espacamentoLogotiposRaw === 'number' && Number.isFinite(espacamentoLogotiposRaw)
      ? Math.min(128, Math.max(0, espacamentoLogotiposRaw))
      : 32
  const barraLogotipos = logos.length > 0 && (
    <div className="wrap ftr-logos-wrap" style={{ marginBottom: `${espacamentoLogotipos}px` }}>
      <ul className="ftr-logos" aria-label={t.rodape.logotipos}>
        {logos.map((l) => {
          const imagem = (
            <span className={l.escuro ? 'ftr-logo tem-escuro' : 'ftr-logo'}>
              {/* Os ficheiros oficiais, tal como foram entregues. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="logo-claro" src={l.claro.url} alt={l.claro.alt} width={l.claro.width} height={l.claro.height} loading="lazy" />
              {l.escuro && (
                // eslint-disable-next-line @next/next/no-img-element
                <img className="logo-escuro" src={l.escuro.url} alt={l.escuro.alt} width={l.escuro.width} height={l.escuro.height} loading="lazy" />
              )}
            </span>
          )
          return (
            <li key={l.id}>
              {l.link ? (
                <LinkSitio className="ftr-logo-link" href={l.link}>
                  {imagem}
                </LinkSitio>
              ) : (
                imagem
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
  const legal = legais.length > 0 && (
    <nav aria-label={t.rodape.legal} className="ftr-legal">
      {legais.map((l, i) => (
        <React.Fragment key={l.id}>
          {i > 0 && <span aria-hidden="true">|</span>}
          <LinkSitio href={l.link}>{l.rotulo}</LinkSitio>
        </React.Fragment>
      ))}
    </nav>
  )
  const base = (
    <div className="wrap ftr-base">
      <p className="small">
        © {new Date().getFullYear()} {denominacao}. Os conteúdos deste site são informativos e dispensam relação advogado-cliente.
      </p>
    </div>
  )
  // Fundo do rodapé (Definições › Rodapé): cor do Tema, outra cor, fotografia, ou o mesmo fundo do
  // Hero (Definições › Fundo), com a mesma cor ou fotografia, o mesmo véu, posição e mosaico.
  const f = fundoDoRodape(rodape, fundo)
  // Letra e cores do texto (Definições › Rodapé › Letra e cores do texto), por parte do rodapé.
  const letra = varsLetraRodape(rodape?.letra)

  // «Visível no site» desligado (Definições > Rodapé): fica só a linha legal
  // (políticas e mapa do site, sempre acessíveis por causa do RGPD) e o ©.
  if (rodape?.visivel === false) {
    return (
      <footer className="ftr ftr-so-legal" style={letra as React.CSSProperties}>
        <div className="wrap">{legal}</div>
        {base}
      </footer>
    )
  }

  return (
    <footer className={['ftr', ...f.classes].join(' ')} style={{ ...f.estilo, ...letra } as React.CSSProperties}>
      {f.foto && (
        <div className="ftr-fundo" aria-hidden="true">
          {f.mosaico ? (
            <div className="ftr-fundo-mosaico" style={{ backgroundImage: `url("${f.foto.url}")`, backgroundPosition: f.posicao }} />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element -- fundo decorativo, já em WebP (tamanho «largo» do Media)
            <img src={f.foto.url} alt="" loading="lazy" style={{ objectPosition: f.posicao }} />
          )}
        </div>
      )}
      {barraLogotipos}

      <div className={`wrap ftr-grid${logos.length > 0 ? ' ftr-grid--apos-logotipos' : ''}`}>
        <div className="ftr-col-contactos">
          <section aria-labelledby="ftr-contactos">
            <h2 id="ftr-contactos" className="ftr-h">
              {porOmissao(rodape?.titulo, textosPT.rodape.titulo, t.rodape.titulo)}
            </h2>
            <ul className="ftr-escritorios">
              {escritorios.map((e) => {
                const telefones = [e.telefone, e.telefoneAlternativo].filter((t): t is string => Boolean(t))
                const whatsapp = e.whatsapp?.trim()
                const whatsappDigits = whatsapp?.replace(/\D/g, '')
                const morada = [e.morada, [e.codigoPostal, e.cidade].filter(Boolean).join(' ')].filter(Boolean).join(', ')
                return (
                  <li key={e.id}>
                    <address>
                      {morada}
                      <br />
                      {telefones.map((t, i) => (
                        <React.Fragment key={t}>
                          {i > 0 && <span aria-hidden="true"> | </span>}
                          <a href={telHref(t)}>{t}</a>
                        </React.Fragment>
                      ))}
                      {whatsapp && (
                        <>
                          {telefones.length > 0 && <br />}
                          {/* Etiqueta à vista: com o mesmo número do telefone, a linha parecia o telefone repetido. */}
                          <span className="ftr-rotulo">{t.contactos.whatsapp} </span>
                          {whatsappDigits ? (
                            <a href={`https://wa.me/${whatsappDigits}`} target="_blank" rel="noopener noreferrer">
                              {whatsapp}
                              <span className="sr">{t.comum.novoSeparador}</span>
                            </a>
                          ) : (
                            <span>{whatsapp}</span>
                          )}
                        </>
                      )}
                      {e.email && (
                        <>
                          {(telefones.length > 0 || whatsapp) && <br />}
                          <span className="ftr-rotulo">{t.contactos.email} </span>
                          <a href={`mailto:${e.email}`}>{e.email}</a>
                        </>
                      )}
                      {!telefones.length && !whatsapp && !e.email && (
                        <>
                          <br />
                          <span className="tag-tbd">{t.comum.aImplementar}</span>
                        </>
                      )}
                    </address>
                  </li>
                )
              })}
            </ul>
            {(rodape?.telefoneGeral || rodape?.emailGeral) && (
              <p className="ftr-email">
                {rodape.telefoneGeral && <a href={telHref(rodape.telefoneGeral)}>{rodape.telefoneGeral}</a>}
                {rodape.telefoneGeral && rodape.emailGeral && <span aria-hidden="true"> | </span>}
                {rodape.emailGeral && <a href={`mailto:${rodape.emailGeral}`}>{rodape.emailGeral}</a>}
              </p>
            )}
          </section>

          {legal}
        </div>

        {redes.length > 0 && (
          <section aria-labelledby="ftr-redes">
            <h2 id="ftr-redes" className="ftr-h">
              {porOmissao(rodape?.tituloRedesSociais, textosPT.rodape.redes, t.rodape.redes)}
            </h2>
            <ul className="ftr-redes">
              {redes.map((r) => (
                <li key={r.id}>
                  <LinkSitio className="social-btn" href={r.link}>
                    <RedeIcone rede={r.rede} icone={r.icone} />
                    <span>{r.rotulo}</span>
                  </LinkSitio>
                </li>
              ))}
            </ul>
          </section>
        )}

        <nav aria-labelledby="ftr-menu">
          <h2 id="ftr-menu" className="ftr-h">
            {t.rodape.site}
          </h2>
          <MenuLinks className="ftr-menu" itens={menu} />
        </nav>
      </div>

      {base}
    </footer>
  )
}
