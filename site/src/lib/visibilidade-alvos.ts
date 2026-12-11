/**
 * O que liga e desliga cada interruptor «Visível no site» que muda logo (sem
 * «Guardar»): nas listas do back-office e no Início. Partilhado pelo
 * componente (InterruptorVisivel.tsx) e pelo servidor (Paginas › visibilidade).
 */
import type { ChaveModulo } from './modulos'

type Alvo =
  | { tipo: 'pagina'; slug: string; modulo: ChaveModulo; sim: string; nao: string }
  | { tipo: 'link'; destino: string; modulo: ChaveModulo; sim: string; nao: string }
  | { tipo: 'redes'; modulo: ChaveModulo; sim: string; nao: string }

export const ALVOS_VISIBILIDADE = {
  agendamento: {
    tipo: 'pagina',
    slug: 'agendamento',
    modulo: 'agendamento',
    sim: 'O Agendamento aparece no menu do topo e no menu do rodapé, e a página /agendamento está aberta.',
    nao: 'O Agendamento está escondido: não aparece nos menus e a página /agendamento não abre.',
  },
  equipa: {
    tipo: 'pagina',
    slug: 'equipa',
    modulo: 'equipa',
    sim: 'A Equipa está aberta: a página /equipa e a ficha de cada advogado abrem, e aparece nos menus.',
    nao: 'A Equipa está escondida: a página /equipa e as fichas dos advogados não abrem e saem dos menus, da pesquisa e da página Início.',
  },
  'areas-de-pratica': {
    tipo: 'pagina',
    slug: 'areas-de-pratica',
    modulo: 'areas',
    sim: 'As Áreas de prática estão abertas: a página /areas-de-pratica e a página de cada área abrem, e aparecem nos menus.',
    nao: 'As Áreas de prática estão escondidas: a página /areas-de-pratica e as páginas das áreas não abrem e saem dos menus e da pesquisa.',
  },
  artigos: {
    tipo: 'pagina',
    slug: 'artigos',
    modulo: 'artigos',
    sim: 'Os Artigos & Publicações estão abertos: a página /artigos e cada artigo abrem, e aparecem nos menus.',
    nao: 'Os Artigos & Publicações estão escondidos: a página /artigos e os artigos não abrem e saem dos menus e da pesquisa.',
  },
  inicio: {
    tipo: 'link',
    destino: '/',
    modulo: 'menus',
    sim: '«Início» aparece no menu do topo e no menu do rodapé.',
    nao: '«Início» está escondido dos menus. A página inicial continua a abrir (o logotipo leva lá).',
  },
  'redes-sociais': {
    tipo: 'redes',
    modulo: 'redesSociais',
    sim: 'As redes sociais aparecem no rodapé do site.',
    nao: 'As redes sociais estão escondidas: o bloco «Redes sociais» sai do rodapé. Cada rede continua guardada.',
  },
} as const satisfies Record<string, Alvo>

export type AlvoVisibilidade = keyof typeof ALVOS_VISIBILIDADE

export const ehAlvoVisibilidade = (v: unknown): v is AlvoVisibilidade => typeof v === 'string' && v in ALVOS_VISIBILIDADE
