import type { Metadata } from 'next'
import {
  Cormorant_Garamond,
  EB_Garamond,
  Geist,
  Hanken_Grotesk,
  Inter,
  Lato,
  Lora,
  Merriweather,
  Newsreader,
  Nunito_Sans,
  Open_Sans,
  Playfair_Display,
  Roboto_Mono,
  Source_Sans_3,
  Source_Serif_4,
  Work_Sans,
} from 'next/font/google'
import React from 'react'

import { visiveis } from '@/fields/common'

import { LanguageSelect, type Lang } from '@/components/site/LanguageSelect'
import { LinguaProvider } from '@/components/site/Lingua'
import { LogoAnimado } from '@/components/site/LogoAnimado'
import { BarraMovel } from '@/components/site/BarraMovel'
import { MenuLinks } from '@/components/site/MenuLinks'
import { MenuMovel } from '@/components/site/MenuMovel'
import { Pesquisa } from '@/components/site/Pesquisa'
import { PreVisualizacao } from '@/components/site/PreVisualizacao'
import { NavProgress } from '@/components/site/NavProgress'
import { CamadaCabecalho, lerFundoCabecalho } from '@/components/site/FundoCabecalho'
import { ThemeToggle } from '@/components/site/ThemeToggle'
import { CabecalhoCompacto } from '@/components/site/CabecalhoCompacto'
import { Rolagem } from '@/components/site/Rolagem'
import { VideoFundo } from '@/components/site/VideoFundo'
import { TickerNoticias, type Velocidade } from '@/components/site/TickerNoticias'
import { Footer } from '@/components/site/Footer'
import { JsonLd } from '@/components/site/JsonLd'
import { LinkSitio } from '@/components/site/LinkSitio'
import { distanciasInicio } from '@/lib/distancias'
import { env } from '@/lib/env'
import { imagemDoLogotipo, logotipos, segundoLogotipo } from '@/lib/logotipo'
import { LogosTopo } from '@/components/site/LogosTopo'
import { indexavel, metadadosPagina, organizacaoLD, SITE, textosSeparador } from '@/lib/seo'
import { moduloLigado } from '@/lib/modulos'
import { fontesCSS } from '@/lib/fontes'
import { fundoSite } from '@/lib/fundo'
import { botoesCSS } from '@/lib/botoes'
import { fmt, nomeCurto } from '@/i18n/site'
import { caminhoAtual, LINGUAS_IMPLEMENTADAS, linguaAtual } from '@/lib/lingua'
import { getTextos } from '@/lib/textos'
import { caminhoNaLingua, LANG_HTML, type LinguaSite } from '@/lib/rotas'
import { emPreVisualizacao, getAreas, getBotoes, getMapaSlugs, getEscritorios, getPlataformaSite, getRedesSociais, getGlobals, getIndicePesquisa, getRodape, linksEm, mediaURL, telHref, themeCSS } from '@/lib/site-data'

import '@/styles/tokens.css'
import './styles.css'

// next/font descarrega as fontes na compilação e serve-as do próprio site (RGPD).
// Uma por cada opção de Definições › Tema › Fontes (lib/fontes.ts), na variável
// --fonte-<valor>. Só as iniciais são pré-carregadas; o navegador só descarrega
// as que a página usa de facto.
const sourceSerif4 = Source_Serif_4({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--fonte-source-serif-4', display: 'swap' })
const playfairDisplay = Playfair_Display({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--fonte-playfair-display', display: 'swap', preload: false })
const lora = Lora({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--fonte-lora', display: 'swap', preload: false })
const merriweather = Merriweather({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--fonte-merriweather', display: 'swap', preload: false })
const ebGaramond = EB_Garamond({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--fonte-eb-garamond', display: 'swap', preload: false })
const cormorantGaramond = Cormorant_Garamond({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--fonte-cormorant-garamond', display: 'swap', preload: false })
const workSans = Work_Sans({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--fonte-work-sans', display: 'swap' })
const inter = Inter({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--fonte-inter', display: 'swap', preload: false })
const sourceSans3 = Source_Sans_3({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--fonte-source-sans-3', display: 'swap', preload: false })
// A Lato não tem 500 nem 600: o navegador usa a 400 e a 700.
const lato = Lato({ subsets: ['latin'], weight: ['400', '700'], variable: '--fonte-lato', display: 'swap', preload: false })
const openSans = Open_Sans({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--fonte-open-sans', display: 'swap', preload: false })
const nunitoSans = Nunito_Sans({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--fonte-nunito-sans', display: 'swap', preload: false })
const geist = Geist({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--fonte-geist', display: 'swap', preload: false })
// Parecidas, livres, com as do site de referência Origin (Lyon Display e Suisse Int'l são pagas); Roboto Mono é a mesma.
const newsreader = Newsreader({ subsets: ['latin'], weight: ['300', '400', '500', '600'], style: ['normal', 'italic'], variable: '--fonte-newsreader', display: 'swap', preload: false })
const hankenGrotesk = Hanken_Grotesk({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--fonte-hanken-grotesk', display: 'swap', preload: false })
const robotoMono = Roboto_Mono({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--fonte-roboto-mono', display: 'swap', preload: false })
const FONTES = [sourceSerif4, playfairDisplay, lora, merriweather, ebGaramond, cormorantGaramond, geist, newsreader, workSans, inter, sourceSans3, lato, openSans, nunitoSans, hankenGrotesk, robotoMono]

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  const [{ marca, inicio }, base] = await Promise.all([getGlobals(), metadadosPagina({ caminho: '/' })])
  const icone = mediaURL(marca?.favicon) ?? imagemDoLogotipo(logotipos(inicio, marca?.nome ?? SITE))
  const descricao = inicio?.subtitulo || marca?.nome || 'Escritório Exemplo, Sociedade de Advogados'
  const separador = textosSeparador(marca)
  return {
    metadataBase: new URL(env.serverURL),
    title: { default: separador.inicio, template: `%s | ${separador.sufixo}` },
    description: descricao,
    applicationName: SITE,
    // Ícone do separador: o favicon oficial (Marca) ou, sem ele, o logotipo (Início → Cabeçalho) tal como foi entregue.
    ...(icone ? { icons: { icon: icone.url, apple: icone.url } } : {}),
    robots: indexavel() ? { index: true, follow: true } : { index: false, follow: false },
    openGraph: { ...base.openGraph, description: descricao },
    formatDetection: { telephone: false },
  }
}

/**
 * Tema aplicado antes da pintura. Segue a preferência do sistema por defeito e
 * respeita a escolha guardada no navegador (wsb-theme).
 * Com um só modo ligado (Definições > Cabeçalho) o HTML sai já nesse modo e a
 * escolha guardada no navegador não conta.
 */
const THEME_BOOT = `(function(){try{var t=localStorage.getItem('wsb-theme');var d=t?t==='dark':(window.matchMedia&&window.matchMedia('(prefers-color-scheme:dark)').matches);document.documentElement.setAttribute('data-theme',d?'dark':'light');}catch(e){}})();`

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [{ marca, tema, idiomas, inicio, cabecalho, fundo }, botoes, escritorios, rodape, menuTopo, menuRodape, legais, redes, botoesTopo, indicePesquisa, previa, areas, plataforma, lingua, caminho, mapaSlugs] =
    await Promise.all([
      getGlobals(),
      getBotoes(),
      getEscritorios(),
      getRodape(),
      // Links: lista única das ligações do site, com Visível/editar/apagar no back-office.
      linksEm('menu-topo'),
      linksEm('menu-rodape'),
      linksEm('rodape-legal'),
      // Redes sociais: Definições > Redes Sociais.
      getRedesSociais(),
      linksEm('botao-topo'),
      getIndicePesquisa(),
      emPreVisualizacao(),
      getAreas(),
      getPlataformaSite(),
      linguaAtual(),
      caminhoAtual(),
      getMapaSlugs(),
    ])
  const t = await getTextos()
  // Definições > Cabeçalho: o que aparece na barra do topo (ligado por defeito).
  // Pesquisa e Idiomas também têm de estar ligados em Plataforma > Plano e funcionalidades.
  const cab = {
    logotipo: cabecalho?.logotipoVisivel !== false,
    menu: cabecalho?.menuVisivel !== false,
    pesquisa: cabecalho?.pesquisaVisivel !== false && moduloLigado(plataforma, 'pesquisa'),
    marcar: cabecalho?.botaoMarcarVisivel !== false,
    modos: (cabecalho?.modosCor ?? 'ambos') as 'ambos' | 'claro' | 'escuro',
    botaoTema: cabecalho?.botaoTemaVisivel !== false,
    idioma: cabecalho?.idiomaVisivel !== false && moduloLigado(plataforma, 'idiomas'),
    // Posição do menu: barra do topo (como sempre) ou painel lateral que abre com o botão Menu.
    posicao: (cabecalho?.posicaoMenu ?? 'topo') as 'topo' | 'esquerda' | 'direita',
    contactos: cabecalho?.contactosVisivel !== false,
    visite: cabecalho?.visiteNosVisivel !== false,
    // Estilo da barra: clássica (de ponta a ponta) ou flutuante (afastada das margens, efeito vidro).
    flutuante: cabecalho?.estiloBarra === 'flutuante',
    // Transparência só no primeiro ecrã; ao descer, a barra volta a ficar opaca (Rolagem.tsx).
    opacidade: 1 - Math.min(100, Math.max(0, Number(cabecalho?.transparenciaBarra ?? 0))) / 100,
    vidro: cabecalho?.desfoqueBarra !== false,
    maiusculas: Boolean(cabecalho?.menuMaiusculas),
  }
  const lateral = cab.posicao !== 'topo'
  // Fundos do cabeçalho (Início › Cabeçalho): a barra do topo e, só com a barra flutuante, a faixa por trás dela.
  const fundoBarra = lerFundoCabecalho(inicio?.barraFundo, { transparente: true })
  const fundoFaixa = cab.flutuante ? lerFundoCabecalho(inicio?.faixaFundo) : lerFundoCabecalho(null)
  const barraTransparente = fundoBarra.classes.includes('hdr-fundo-transp')
  const classesHdr = [
    'hdr',
    lateral && `hdr-lado ${cab.posicao === 'esquerda' ? 'hdr-lado-esq' : 'hdr-lado-dir'}`,
    cab.flutuante && 'hdr-flutuante',
    cab.opacidade < 1 && 'hdr-transparente',
    barraTransparente && 'hdr-fundo-transp',
    cab.vidro && cab.opacidade < 1 && 'hdr-vidro',
    cab.maiusculas && 'hdr-maiusculas',
  ]
    .filter(Boolean)
    .join(' ')
  const cta = botoesTopo[0]
  const ctaTopo = cab.marcar ? cta : undefined
  const menuTopoVisivel = cab.menu ? menuTopo : []
  const telefoneGeral = rodape?.telefoneGeral?.trim() || null
  // WhatsApp: o de Rodapé e contactos; sem ele, o do primeiro escritório que o tiver.
  const whatsapp = rodape?.whatsapp?.trim() || escritorios.find((e) => e.whatsapp?.trim())?.whatsapp || null
  // Distâncias de Início (Distâncias verticais) com «Em todas as páginas do website».
  const distGerais = distanciasInicio(inicio?.distancias).gerais as Record<string, string>
  const fundoTodo = fundoSite(fundo, mediaURL(fundo?.fotografia, 'largo'), {
    src: mediaURL(fundo?.video)?.url ?? fundo?.videoURL?.trim() ?? null,
    capa: mediaURL(fundo?.capaVideo, 'largo'),
  })
  // A página precisa de saber quando passa o primeiro ecrã: barra transparente ou vídeo de fundo.
  const comRolagem = cab.opacidade < 1 || barraTransparente || fundoTodo?.tipo === 'video'
  // Logotipo: só em Menus > Início → Cabeçalho, uma versão por modo (imagem ou vídeo).
  // "Visível" desligado nesse separador: mostra-se a denominação.
  const nomeMarca = marca?.nome ?? 'Escritório Exemplo'
  const logos = logotipos(inicio, nomeMarca)
  // Segundo logotipo, ao lado do primeiro (Início → Cabeçalho).
  const segundoLogo = segundoLogotipo(inicio)
  const logoDuracao = inicio?.logotipoVelocidade === 'normal' ? null : (inicio?.logotipoDuracao ?? 5)
  const logoEmLoop = Boolean(inicio?.logotipoEmLoop)
  // Uma língua só fica ativa no seletor quando está ligada no back-office
  // (Definições › Idiomas) E as páginas traduzidas existem no site (lib/lingua.ts).
  const ligada = (k: LinguaSite) => k === 'pt' || (Boolean(idiomas?.[k]) && LINGUAS_IMPLEMENTADAS.includes(k))
  // Cada idioma pode ficar fora da lista (Definições > Cabeçalho > Idioma).
  const naLista = (k: 'pt' | 'en' | 'fr' | 'es' | 'zh') => cabecalho?.idiomasVisiveis?.[k] !== false
  const langs: Lang[] = (
    [
      // nome: na própria língua (como aparece na lista); nomePT: na língua da página, para o leitor de ecrã.
      ['pt', { code: 'PT', nome: 'Português', nomePT: t.linguas.pt }],
      ['en', { code: 'EN', nome: 'English', nomePT: t.linguas.en }],
      ['fr', { code: 'FR', nome: 'Français', nomePT: t.linguas.fr }],
      ['es', { code: 'ES', nome: 'Español', nomePT: t.linguas.es }],
      ['zh', { code: 'CHI', nome: '中文', nomePT: t.linguas.zh }],
    ] as const
  )
    .filter(([k]) => naLista(k))
    // Cada língua leva à mesma página, com o endereço dessa língua (lib/rotas.ts).
    .map(([k, l]) => ({ ...l, ativo: ligada(k), atual: k === lingua, href: caminhoNaLingua(caminho, k, mapaSlugs), hreflang: LANG_HTML[k] }))
  const noticias = inicio?.noticiasAtiva
    ? visiveis(inicio.noticias).filter((n) => n.texto?.trim())
    : []

  const menu = (
    <MenuMovel
      itens={menuTopoVisivel}
      cta={ctaTopo}
      pesquisa={cab.pesquisa}
      telefone={telefoneGeral ? { texto: telefoneGeral, href: telHref(telefoneGeral) } : null}
      email={rodape?.emailGeral}
      lado={cab.posicao === 'topo' ? 'ecra' : cab.posicao}
      {...(lateral
        ? {
            marca: { nome: nomeMarca, ...logos, duracao: logoDuracao, emLoop: logoEmLoop },
            escritorios: escritorios.map((e) => ({ id: e.id, nome: e.nome ?? '', cidade: e.cidade ?? '', slug: e.slug })),
            mostrarContactos: cab.contactos,
            mostrarVisite: cab.visite,
          }
        : {})}
    />
  )

  return (
    <html
      lang={LANG_HTML[lingua]}
      data-theme={cab.modos === 'claro' ? 'light' : 'dark'}
      className={FONTES.map((f) => f.variable).join(' ')}
      suppressHydrationWarning
    >
      <head>
        {cab.modos === 'ambos' && <script dangerouslySetInnerHTML={{ __html: THEME_BOOT }} />}
        <style dangerouslySetInnerHTML={{ __html: themeCSS(tema) + fontesCSS(tema?.fonteTitulos, tema?.fonteTexto, tema?.fonteMenu) + botoesCSS(botoes) }} />
      </head>
      <body
        className={
          [fundoTodo && 'tem-fundo-site', fundoTodo?.tipo === 'video' && 'tem-video-fundo', cab.flutuante && 'com-barra-flutuante']
            .filter(Boolean)
            .join(' ') || undefined
        }
      >
        <LinguaProvider lingua={lingua} mapa={mapaSlugs} textos={t} escritorio={nomeCurto(nomeMarca)}>
        {comRolagem && <Rolagem />}
        {/* Definições › Fundo: vídeo (sempre em todo o website) ou fotografia «Em todo o website», com véu. */}
        {fundoTodo?.tipo === 'video' && (
          <VideoFundo
            src={fundoTodo.src}
            capa={fundoTodo.capa}
            posicao={fundoTodo.posicao}
            veu={fundoTodo.veu}
            veuTopo={fundoTodo.veuTopo}
            noTelemovel={fundoTodo.noTelemovel}
          />
        )}
        {fundoTodo?.tipo === 'fotografia' && (
          <div className="site-fundo" aria-hidden="true" style={{ '--site-veu': String(fundoTodo.veu) } as React.CSSProperties}>
            {fundoTodo.mosaico ? (
              <div className="site-fundo-mosaico" style={{ backgroundImage: `url("${fundoTodo.foto.url}")`, backgroundPosition: fundoTodo.posicao }} />
            ) : (
              // Decorativo, mas por trás de todo o ecrã é muitas vezes o LCP: prioridade alta.
              // eslint-disable-next-line @next/next/no-img-element -- fundo decorativo, já em WebP (tamanho «largo» do Media)
              <img src={fundoTodo.foto.url} alt="" fetchPriority="high" style={{ objectPosition: fundoTodo.posicao }} />
            )}
          </div>
        )}
        <NavProgress />
        {previa && <PreVisualizacao serverURL={env.serverURL} />}
        <a className="skip" href="#main">
          {t.comum.saltarConteudo}
        </a>
        {/* Faixa por trás da barra flutuante: do topo do ecrã ao início da página. */}
        <CamadaCabecalho fundo={fundoFaixa} className="hdr-faixa" />
        <header
          className={classesHdr}
          style={cab.opacidade < 1 ? ({ '--hdr-opacidade': String(cab.opacidade) } as React.CSSProperties) : undefined}
        >
          <CamadaCabecalho fundo={fundoBarra} className="hdr-camada" />
          <CabecalhoCompacto />
          <div className="wrap hdr-in">
            {/* Painel à esquerda: o botão Menu vem antes do logotipo. */}
            {cab.posicao === 'esquerda' && menu}
            {cab.logotipo && (
              <LogosTopo segundo={segundoLogo}>
                <LogoAnimado
                  href="/"
                  rotulo={fmt(t.comum.paginaInicial, { nome: nomeMarca })}
                  nome={nomeMarca}
                  claro={logos.claro}
                  escuro={logos.escuro}
                  duracao={logoDuracao}
                  emLoop={logoEmLoop}
                />
              </LogosTopo>
            )}
            {cab.menu && !lateral && (
              <nav aria-label={t.comum.principal}>
                <MenuLinks className="nav" itens={menuTopo} />
              </nav>
            )}
            <div className="hdr-tools">
              {cab.pesquisa && <Pesquisa itens={indicePesquisa} />}
              {ctaTopo && (
                <LinkSitio className="btn btn-primary hdr-cta" data-botao="marcar-topo" href={ctaTopo.link} aria-label={ctaTopo.rotulo}>
                  <span className="cta-long">{ctaTopo.rotulo}</span>
                  {/* No telemóvel, só a primeira palavra (ex.: Marcar). */}
                  <span className="cta-short" aria-hidden="true">
                    {ctaTopo.rotulo.split(' ')[0]}
                  </span>
                </LinkSitio>
              )}
              {cab.modos === 'ambos' && cab.botaoTema && <ThemeToggle />}
              {cab.idioma && langs.length > 0 && <LanguageSelect langs={langs} />}
              {cab.posicao !== 'esquerda' && menu}
            </div>
          </div>
        </header>
        {noticias.length > 0 && (
          <TickerNoticias
            noticias={noticias.map((n) => ({
              texto: (n.texto ?? '').replace(/\r?\n+/g, ' ').trim(),
              link: n.link?.trim() || null,
            }))}
            corFundo={inicio?.noticiasCorFundo || '#0d1624'}
            corTexto={inicio?.noticiasCorTexto || '#d1d5db'}
            velocidade={(inicio?.noticiasVelocidade ?? 'normal') as Velocidade}
          />
        )}
        {/* Distâncias de Início com «Em todas as páginas do website» (barra de notícias → conteúdo → rodapé). */}
        <main id="main" className={distGerais['--d-g-fim-para-rodape'] ? 'main-fim' : undefined} style={distGerais as React.CSSProperties}>
          {children}
        </main>
        <Footer
          rodape={rodape}
          escritorios={escritorios}
          menu={menuRodape}
          legais={legais}
          redes={redes}
          denominacao={marca?.nome ?? 'Escritório Exemplo, Sociedade de Advogados'}
          fundo={fundo}
        />
        <BarraMovel telefone={telefoneGeral} cta={cta} whatsapp={whatsapp} />
        <JsonLd
          dados={await organizacaoLD({
            nome: marca?.nome || 'Escritório Exemplo, Sociedade de Advogados',
            // JSON-LD: a imagem do logotipo (Início → Cabeçalho); um vídeo não serve.
            logo: imagemDoLogotipo(logos)?.url,
            telefone: telefoneGeral,
            email: rodape?.emailGeral,
            redes: redes.map((r) => r.link),
            escritorios,
            areas,
          })}
        />
        </LinguaProvider>
      </body>
    </html>
  )
}
