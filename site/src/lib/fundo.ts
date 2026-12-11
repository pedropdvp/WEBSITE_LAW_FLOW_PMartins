/**
 * Fundo da faixa de destaque da página Início (entre a barra de notícias e a
 * barra dos números), definido em Definições › Fundo. Só essa faixa muda: o
 * cabeçalho, a barra de notícias, a barra dos números e o rodapé ficam como
 * estão, e tudo o que está na faixa fica por cima do fundo.
 */
import { HEX } from './contrast'

export type FundoGuardado = {
  /** «Visível no site»: desligado, a faixa fica com a cor do Tema. */
  visivel?: boolean | null
  tipo?: string | null
  corClaro?: string | null
  corEscuro?: string | null
  ajuste?: string | null
  posicao?: string | null
  veu?: number | null
  /** Com fotografia: também por trás de todas as páginas do site. */
  todoOSite?: boolean | null
  /** Com vídeo: véu do primeiro ecrã (40 a 70%), onde o vídeo aparece com força. */
  veuTopo?: number | null
  /** Com vídeo: também no telemóvel (por omissão, só a imagem de capa). */
  videoNoTelemovel?: boolean | null
}

export type FundoHero = {
  /** Classes a juntar a `hero`. */
  classes: string[]
  /** Variáveis CSS da secção. */
  estilo: Record<string, string>
  /** Fotografia a mostrar atrás do conteúdo (null: sem fotografia). */
  foto: { url: string; alt: string } | null
  /** Fotografia em mosaico (CSS) em vez de a preencher a faixa. */
  mosaico: boolean
  /** Posição da fotografia (CSS object-position / background-position). */
  posicao: string
}

const POSICOES: Record<string, string> = { topo: 'center top', centro: 'center center', baixo: 'center bottom' }

export function fundoHero(f: FundoGuardado | null | undefined, foto: { url: string; alt: string } | null): FundoHero {
  const vazio: FundoHero = { classes: [], estilo: {}, foto: null, mosaico: false, posicao: POSICOES.centro }
  if (!f || f.visivel === false || !f.tipo || f.tipo === 'tema') return vazio
  if (f.tipo === 'cor') {
    const estilo: Record<string, string> = {}
    if (f.corClaro && HEX.test(f.corClaro)) estilo['--hero-fundo-claro'] = f.corClaro
    if (f.corEscuro && HEX.test(f.corEscuro)) estilo['--hero-fundo-escuro'] = f.corEscuro
    return Object.keys(estilo).length ? { ...vazio, classes: ['hero-fundo-cor'], estilo } : vazio
  }
  if (f.tipo === 'fotografia' && foto) {
    const veu = Math.min(90, Math.max(0, Number(f.veu ?? 40)))
    return {
      classes: ['hero-fundo-foto'],
      estilo: { '--hero-veu': String(veu / 100) },
      foto,
      mosaico: f.ajuste === 'repetir',
      posicao: POSICOES[f.posicao ?? 'centro'] ?? POSICOES.centro,
    }
  }
  return vazio
}

type Imagem = { url: string; alt: string }

export type FundoSite =
  | {
      tipo: 'fotografia'
      foto: Imagem
      mosaico: boolean
      posicao: string
      /** Opacidade do véu (0,8 a 0,9): o texto corrido assenta na fotografia. */
      veu: number
    }
  | {
      tipo: 'video'
      /** Endereço do ficheiro de vídeo (carregado ou https). */
      src: string
      /** Imagem de capa: enquanto carrega, em pausa, com menos movimento e no telemóvel. */
      capa: Imagem
      posicao: string
      /** Opacidade do véu por trás do texto (0,8 a 0,9). */
      veu: number
      /** Opacidade do véu no primeiro ecrã (0,4 a 0,7). */
      veuTopo: number
      noTelemovel: boolean
    }

const limitar = (v: unknown, min: number, max: number, omissao: number) => {
  const n = Number(v ?? omissao)
  return Math.min(max, Math.max(min, Number.isFinite(n) ? n : omissao))
}

/**
 * Fundo por trás de todas as páginas: fotografia com «Em todo o website»
 * (pedido de 11-11-2026) ou vídeo (pedido de 19-11-2026, que fica sempre por
 * trás de todo o site). Só com o fundo visível. O véu por trás do texto nunca
 * fica abaixo de 80% e o do primeiro ecrã nunca abaixo de 40%, para o texto
 * continuar legível (o back-office já o exige). Com vídeo, sem capa não há
 * fundo: a capa é obrigatória.
 */
export function fundoSite(
  f: FundoGuardado | null | undefined,
  foto: Imagem | null,
  video?: { src: string | null; capa: Imagem | null },
): FundoSite | null {
  if (!f || f.visivel === false) return null
  const posicao = POSICOES[f.posicao ?? 'centro'] ?? POSICOES.centro
  const veu = limitar(f.veu, 80, 90, 80) / 100
  if (f.tipo === 'video') {
    if (!video?.src || !video.capa) return null
    return {
      tipo: 'video',
      src: video.src,
      capa: video.capa,
      posicao,
      veu,
      veuTopo: limitar(f.veuTopo, 40, 70, 40) / 100,
      noTelemovel: Boolean(f.videoNoTelemovel),
    }
  }
  if (f.tipo !== 'fotografia' || !f.todoOSite || !foto) return null
  return { tipo: 'fotografia', foto, mosaico: f.ajuste === 'repetir', posicao, veu }
}

/**
 * Fundo do rodapé (pedido de 28-11-2026): «tema» (como está), «cor», «fotografia» ou «hero», que
 * continua o fundo da faixa de destaque com as mesmas regras de fundoHero() (cor, fotografia, véu,
 * posição, mosaico e «Visível»). As classes e variáveis passam de hero-… para ftr-….
 */
export function fundoRodape(
  r: { tipo?: string | null; corClaro?: string | null; corEscuro?: string | null; posicao?: string | null; veu?: number | null },
  hero: FundoGuardado | null | undefined,
  foto: { url: string; alt: string } | null,
): FundoHero {
  const h =
    r.tipo === 'hero'
      ? fundoHero(hero, foto)
      : r.tipo === 'cor' || r.tipo === 'fotografia'
        ? fundoHero({ tipo: r.tipo, corClaro: r.corClaro, corEscuro: r.corEscuro, posicao: r.posicao, veu: r.veu }, foto)
        : fundoHero(null, null)
  return {
    ...h,
    classes: h.classes.map((c) => c.replace(/^hero-/, 'ftr-')),
    estilo: Object.fromEntries(Object.entries(h.estilo).map(([k, v]) => [k.replace(/^--hero-/, '--ftr-'), v])),
  }
}
