import type { Metadata } from 'next'
import React from 'react'

import { visiveis } from '@/fields/common'

import { HeroAteIdioma } from '@/components/site/HeroAteIdioma'
import { HeroCarrossel, type Ajuste, type Diapositivo } from '@/components/site/HeroCarrossel'
import { HeroVideo } from '@/components/site/HeroVideo'
import { PersonCard } from '@/components/site/PersonCard'
import { BotoesLinks } from '@/components/site/BotoesLinks'
import { fundoFaixaConfianca, fundoHero } from '@/lib/fundo'
import { metadadosPagina } from '@/lib/seo'
import { escondido, getEquipa, getGlobals, linksEm, mediaURL } from '@/lib/site-data'
import { comEscritorio, getTextos } from '@/lib/textos'
import { distanciasInicio } from '@/lib/distancias'
import { varsCoresDestaque } from '@/lib/cores-destaque'
import { estiloLetra } from '@/lib/letra-destaque'

export async function generateMetadata(): Promise<Metadata> {
  const { inicio } = await getGlobals()
  return metadadosPagina({ caminho: '/', descricao: inicio?.subtitulo })
}

export default async function HomePage() {
  const t = await getTextos()
  const [{ inicio, fundo }, equipa, botoes] = await Promise.all([
    getGlobals(),
    getEquipa(),
    linksEm('botoes-destaque'),
  ])
  const imagem = mediaURL(inicio?.imagem, 'largo')
  // Com um vídeo escolhido na Página Início, o destaque mostra-o; sem vídeo, a imagem.
  const video = mediaURL(inicio?.video)
  // «Vídeo visível» desligado: o vídeo fica guardado mas não aparece (volta a imagem ou o carrossel).
  const videoSrc = inicio?.videoVisivel === false ? null : (video?.url ?? inicio?.videoURL ?? null)
  // Carrossel ativo no back-office: substitui o vídeo, no mesmo espaço (16:9).
  const diapositivos: Diapositivo[] = inicio?.carrosselAtivo
    ? visiveis(inicio.carrosselImagens).flatMap((d) => {
        const img = mediaURL(d.imagem, 'largo')
        return img ? [{ url: img.url, alt: img.alt, legenda: d.legenda }] : []
      })
    : []
  const temCarrossel = diapositivos.length > 0
  const temMedia = temCarrossel || Boolean(videoSrc)
  // Opção do back-office: o vídeo (ou o carrossel) ocupa também o espaço do
  // texto, inteiro (16:9). O texto continua no HTML, escondido, e basta
  // desligar a opção para repor tudo como estava.
  const videoTotal = Boolean(temMedia && inicio?.videoOcupaDestaque)
  // Letra do título e do subtítulo (Início › Destaque); sem escolha, nenhum estilo em linha.
  const letra = inicio?.letra
  const estiloTitulo = estiloLetra(
    { tamanho: letra?.tituloTamanho, fonte: letra?.tituloFonte, espessura: letra?.tituloEspessura, italico: letra?.tituloItalico },
    { telemovel: 'max(34px, 9vw)', entrelinha: 1.17 },
  )
  const estiloSubtitulo = estiloLetra(
    { tamanho: letra?.subtituloTamanho, fonte: letra?.subtituloFonte, espessura: letra?.subtituloEspessura, italico: letra?.subtituloItalico },
    { telemovel: 'max(18px, 5vw)', entrelinha: 1.55 },
  )
  // Só com a imagem fixa: fica por detrás do texto, com as transparências do back-office.
  const fotoFundo = !temMedia && Boolean(imagem)
  const opacidade = (transparencia: number | null | undefined, porDefeito: number) =>
    100 - Math.min(100, Math.max(0, transparencia ?? porDefeito))
  const Titulo = videoTotal ? 'p' : 'h1'
  // Secções com "Visível" no back-office (Página Início); desligada, a secção sai do site.
  const destaqueVisivel = inicio?.destaqueVisivel !== false
  const confianca = inicio?.confiancaVisivel !== false ? visiveis(inicio?.confianca) : []
  // A secção da equipa leva às fichas: sai também quando Equipa está escondida (Menus > Equipa).
  const equipaVisivel = inicio?.equipaVisivel !== false && equipa.length > 0 && !(await escondido('/equipa'))
  // Fundo da faixa de destaque (Definições › Fundo): cor ou fotografia, por baixo de tudo o que lá está.
  const fundoDestaque = fundoHero(fundo, mediaURL(fundo?.fotografia, 'largo'))
  // Fundo da faixa de confiança (Início › Faixa de confiança): cor, fotografia ou o fundo do destaque.
  const cf = inicio?.confiancaFundo
  const fundoFaixa = fundoFaixaConfianca(
    { tipo: cf?.tipo, corClaro: cf?.corClaro, corEscuro: cf?.corEscuro, posicao: cf?.posicao, transparencia: cf?.transparencia },
    fundo,
    mediaURL(cf?.tipo === 'hero' ? fundo?.fotografia : cf?.fotografia, 'largo'),
  )

  // Distâncias verticais (Início › Distâncias verticais); «Por defeito» fica a medida atual do CSS.
  const dist = distanciasInicio(inicio?.distancias).locais

  return (
    <div className="pg-inicio" style={dist}>
      {!destaqueVisivel && <h1 className="sr">{inicio?.titulo}</h1>}
      {destaqueVisivel && (
        <section
          className={['hero', ...fundoDestaque.classes].join(' ')}
          style={{ ...fundoDestaque.estilo, ...varsCoresDestaque(inicio?.cores) } as React.CSSProperties}
        >
          {fundoDestaque.foto && (
            <div className="hero-fundo" aria-hidden="true">
              {fundoDestaque.mosaico ? (
                <div
                  className="hero-fundo-mosaico"
                  style={{ backgroundImage: `url("${fundoDestaque.foto.url}")`, backgroundPosition: fundoDestaque.posicao }}
                />
              ) : (
                // Decorativo, mas no telemóvel é o maior elemento visível (o LCP): prioridade alta.
                // eslint-disable-next-line @next/next/no-img-element -- fundo decorativo, já em WebP (tamanho «largo» do Media)
                <img src={fundoDestaque.foto.url} alt="" fetchPriority="high" style={{ objectPosition: fundoDestaque.posicao }} />
              )}
            </div>
          )}
          {videoTotal && <h1 className="sr">{inicio?.titulo}</h1>}
          <div
            className={
              temMedia
                ? `wrap hero-grid tem-video${videoTotal ? ' video-total' : ''}`
                : `wrap hero-grid${fotoFundo ? ' foto-fundo' : ''}`
            }
            style={
              fotoFundo
                ? ({
                    '--hero-foto-opacidade': opacidade(inicio?.imagemTransparencia, 0) / 100,
                    '--hero-texto-fundo': `${opacidade(inicio?.textoTransparencia, 15)}%`,
                  } as React.CSSProperties)
                : undefined
            }
          >
            {fotoFundo && <HeroAteIdioma />}
            <div
              className="hero-copy"
              aria-hidden={videoTotal || undefined}
              inert={videoTotal || undefined}
            >
              {inicio?.kicker && <span className="kicker">{inicio.kicker}</span>}
              <Titulo className="display" style={estiloTitulo}>
                {inicio?.titulo}
              </Titulo>
              {inicio?.subtitulo && (
                <p className="lead" style={estiloSubtitulo}>
                  {inicio.subtitulo}
                </p>
              )}
              <BotoesLinks botoes={botoes} botao="destaque-inicio" />
            </div>
            <div className="hero-media">
              {temCarrossel ? (
                <HeroCarrossel
                  itens={diapositivos}
                  intervalo={inicio?.carrosselIntervalo ?? 5}
                  ajuste={(inicio?.carrosselAjuste ?? 'conter') as Ajuste}
                />
              ) : videoSrc ? (
                // A imagem só aparece antes do vídeo com a opção ativa no back-office.
                <HeroVideo
                  src={videoSrc}
                  poster={inicio?.imagemAntesDoVideo ? imagem?.url : undefined}
                  alt={video?.alt || t.media.videoEscritorio}
                />
              ) : imagem ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={imagem.url} alt={imagem.alt} />
              ) : (
                <div
                  className="hero-placeholder"
                  role="img"
                  aria-label={t.media.espacoFoto}
                >
                  <span className="tag-tbd">{t.comum.aImplementar}</span>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {confianca.length > 0 && (
        <section
          className={['trust', ...fundoFaixa.classes].join(' ')}
          style={fundoFaixa.estilo as React.CSSProperties}
          aria-label={t.inicio.faixaConfianca}
        >
          {fundoFaixa.classes.includes('trust-com-cor') && <div className="trust-fundo trust-fundo-cor" aria-hidden="true" />}
          {fundoFaixa.foto && (
            <div className="trust-fundo" aria-hidden="true">
              {fundoFaixa.mosaico ? (
                <div
                  className="trust-fundo-mosaico"
                  style={{ backgroundImage: `url("${fundoFaixa.foto.url}")`, backgroundPosition: fundoFaixa.posicao }}
                />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element -- fundo decorativo, já em WebP (tamanho «largo» do Media)
                <img src={fundoFaixa.foto.url} alt="" loading="lazy" style={{ objectPosition: fundoFaixa.posicao }} />
              )}
            </div>
          )}
          <div className="wrap">
            <ul>
              {confianca.map((c) => (
                <li key={c.id ?? c.titulo}>
                  <span className="n">{c.numero}</span>
                  <span className="t">{c.titulo}</span>
                  {c.detalhe && <span className="s">{c.detalhe}</span>}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {equipaVisivel && (
        <section className="sec inicio-equipa">
          <div className="wrap">
            <div className="sec-head">
              <span className="kicker">{t.inicio.equipaKicker}</span>
              <h2 className="h2">{await comEscritorio(t.inicio.equipaTitulo)}</h2>
            </div>
            <div className="grid g4">
              {equipa.map((p) => (
                <PersonCard key={p.id} p={p} />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  )
}
