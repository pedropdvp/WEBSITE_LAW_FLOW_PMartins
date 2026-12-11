/**
 * Funcionalidades da plataforma (pedido de 05-11-2026).
 *
 * Cada funcionalidade tem um interruptor em Plataforma > Plano e
 * funcionalidades (liga-a para o cliente) e só fica disponível a quem o
 * Administrador a atribuir, utilizador a utilizador (Administração >
 * Utilizadores > Acessos). Por defeito nada está ligado nem atribuído: o
 * cliente tem o site básico e não entra no back-office.
 *
 * As funcionalidades com `site` têm também uma parte pública: desligadas,
 * essa parte sai do site (páginas, botões, menus, sitemap).
 *
 * O Administrador da plataforma vê e usa sempre tudo.
 */

export const MODULOS = [
  { chave: 'menus', rotulo: 'Menus: páginas e textos', colecoes: ['paginas'], globais: ['inicio', 'pagina-contactos'] },
  { chave: 'equipa', rotulo: 'Equipa', colecoes: ['advogados'], globais: [] },
  { chave: 'areas', rotulo: 'Áreas de prática', colecoes: ['areas'], globais: [] },
  { chave: 'artigos', rotulo: 'Artigos & Publicações', colecoes: ['artigos'], globais: [], site: 'Páginas /artigos e entradas dos menus' },
  { chave: 'agendamento', rotulo: 'Agendamento', colecoes: ['agendamentos'], globais: [], site: 'Página /agendamento e botões «Marcar consulta»' },
  { chave: 'pagamentos', rotulo: 'Pagamentos (MB WAY, Multibanco, cartão)', colecoes: [], globais: [], site: 'Pagamento da consulta no agendamento' },
  { chave: 'media', rotulo: 'Vídeos e imagens', colecoes: ['media'], globais: [] },
  { chave: 'escritorios', rotulo: 'Escritórios', colecoes: ['escritorios'], globais: [] },
  { chave: 'links', rotulo: 'Links', colecoes: ['links'], globais: [] },
  { chave: 'redirecionamentos', rotulo: 'Redirecionamentos', colecoes: ['redirecionamentos'], globais: [] },
  { chave: 'redesSociais', rotulo: 'Redes sociais', colecoes: ['redes-sociais'], globais: [] },
  { chave: 'cabecalho', rotulo: 'Cabeçalho', colecoes: [], globais: ['cabecalho'] },
  { chave: 'rodape', rotulo: 'Rodapé', colecoes: [], globais: ['rodape'] },
  { chave: 'emails', rotulo: 'Emails', colecoes: [], globais: ['emails'] },
  { chave: 'marca', rotulo: 'Marca', colecoes: [], globais: ['marca'] },
  { chave: 'tema', rotulo: 'Tema (cores e fontes), Botões e Fundo', colecoes: [], globais: ['tema', 'botoes', 'fundo'] },
  { chave: 'idiomas', rotulo: 'Idiomas', colecoes: [], globais: ['idiomas'], site: 'Seletor de línguas do site' },
  { chave: 'assistente', rotulo: 'Assistente «Encontre o advogado certo»', colecoes: [], globais: [], site: 'Assistente da página Áreas de prática' },
  { chave: 'pesquisa', rotulo: 'Pesquisa no site', colecoes: [], globais: [], site: 'Pesquisa do topo do site (Ctrl/Cmd + K)' },
  { chave: 'areaReservada', rotulo: 'Área reservada (documentos)', colecoes: ['documentos'], globais: [] },
  { chave: 'utilizadores', rotulo: 'Utilizadores e organizações', colecoes: ['users', 'organizacoes'], globais: [] },
  { chave: 'rascunhos', rotulo: 'Aprovação de rascunhos', colecoes: ['rascunhos'], globais: [] },
  { chave: 'auditoria', rotulo: 'Registo de auditoria', colecoes: ['registos-auditoria'], globais: [] },
  { chave: 'faturacao', rotulo: 'Faturação (opções mensais e cobranças)', colecoes: ['opcoes-mensais', 'cobrancas'], globais: [] },
] as const satisfies readonly { chave: string; rotulo: string; colecoes: readonly string[]; globais: readonly string[]; site?: string }[]

export type ChaveModulo = (typeof MODULOS)[number]['chave']
export const CHAVES_MODULOS: readonly ChaveModulo[] = MODULOS.map((m) => m.chave)

/** Interruptores do painel Plano e funcionalidades: um por funcionalidade. */
export type ModulosLigados = Partial<Record<ChaveModulo, boolean | null>>

export type Plataforma = {
  plano?: Plano | null
  limiteMenuTopo?: number | null
  modulos?: ModulosLigados | null
}

/** A funcionalidade a que pertence cada coleção ou global (as da Plataforma ficam de fora: são só do Administrador). */
export function moduloDe(tipo: 'colecao' | 'global', slug: string): ChaveModulo | null {
  const m = MODULOS.find((x) => (tipo === 'colecao' ? (x.colecoes as readonly string[]) : (x.globais as readonly string[])).includes(slug))
  return m?.chave ?? null
}

export const moduloLigado = (plataforma: Plataforma | null | undefined, chave: ChaveModulo): boolean => plataforma?.modulos?.[chave] === true

/* ---------- Planos ---------- */

export const PLANOS = [
  { valor: 'basico', rotulo: 'Básico: site até 5 menus, sem back-office para o cliente' },
  { valor: 'profissional', rotulo: 'Profissional: até 10 menus e edição de textos e vídeos' },
  { valor: 'personalizado', rotulo: 'Personalizado: 10 menus ou mais, tudo configurável, opções mensais' },
] as const
export type Plano = (typeof PLANOS)[number]['valor']

/** O que cada plano liga ao ser escolhido. Depois, cada interruptor pode ser mudado à mão. */
export const PREDEFINICOES: Record<Plano, { limiteMenuTopo: number; modulos: readonly ChaveModulo[] }> = {
  basico: { limiteMenuTopo: 5, modulos: [] },
  profissional: { limiteMenuTopo: 10, modulos: ['menus', 'equipa', 'areas', 'media'] },
  personalizado: { limiteMenuTopo: 10, modulos: CHAVES_MODULOS },
}

export function predefinicaoDoPlano(plano: Plano): { limiteMenuTopo: number; modulos: Record<ChaveModulo, boolean> } {
  const p = PREDEFINICOES[plano]
  return {
    limiteMenuTopo: p.limiteMenuTopo,
    modulos: Object.fromEntries(CHAVES_MODULOS.map((c) => [c, p.modulos.includes(c)])) as Record<ChaveModulo, boolean>,
  }
}

/** Limite do menu do topo quando o painel ainda não foi gravado (cliente novo: plano Básico). */
export const LIMITE_MENU_TOPO_INICIAL = PREDEFINICOES.basico.limiteMenuTopo

/* ---------- Quem pode usar cada funcionalidade ---------- */

export type UtilizadorAcesso = {
  perfil?: string | null
  tipo?: string | null
  ativo?: boolean | null
  acessoBackoffice?: boolean | null
  modulos?: readonly string[] | null
  semLimiteMenus?: boolean | null
}

export const ehAdministrador = (u: UtilizadorAcesso | null | undefined): boolean =>
  Boolean(u) && u?.ativo !== false && u?.tipo === 'interno' && u?.perfil === 'admin'

/** Entra no back-office: o Administrador, ou um colaborador a quem ele deu acesso. */
export const entraNoBackoffice = (u: UtilizadorAcesso | null | undefined): boolean =>
  ehAdministrador(u) || (Boolean(u) && u?.ativo !== false && u?.tipo === 'interno' && u?.acessoBackoffice === true)

/**
 * Usa a funcionalidade no back-office: o Administrador sempre; os outros só
 * com as três condições: acesso ao back-office, funcionalidade ligada para o
 * cliente e atribuída a esta pessoa.
 */
export function podeUsar(u: UtilizadorAcesso | null | undefined, plataforma: Plataforma | null | undefined, chave: ChaveModulo): boolean {
  if (ehAdministrador(u)) return true
  if (!entraNoBackoffice(u)) return false
  return moduloLigado(plataforma, chave) && (u?.modulos ?? []).includes(chave)
}

/**
 * Máximo de entradas visíveis no menu do topo para quem grava, ou null sem
 * limite: o Administrador e quem ele autorizou a passar o limite do plano.
 */
export function limiteMenuTopoPara(u: UtilizadorAcesso | null | undefined, plataforma: Plataforma | null | undefined): number | null {
  if (ehAdministrador(u) || (entraNoBackoffice(u) && u?.semLimiteMenus === true)) return null
  return plataforma?.limiteMenuTopo ?? LIMITE_MENU_TOPO_INICIAL
}

/* ---------- Site público ---------- */

/** Endereços do site que pertencem a uma funcionalidade: saem dos menus e dão 404 quando ela está desligada. */
export const CAMINHOS_DE_MODULO: readonly { prefixo: string; modulo: ChaveModulo }[] = [
  { prefixo: '/artigos', modulo: 'artigos' },
  { prefixo: '/agendamento', modulo: 'agendamento' },
]

export function moduloDoCaminho(endereco: string | null | undefined): ChaveModulo | null {
  const caminho = (endereco ?? '').trim().replace(/[?#].*$/, '').replace(/\/+$/, '') || '/'
  return CAMINHOS_DE_MODULO.find((c) => caminho === c.prefixo || caminho.startsWith(`${c.prefixo}/`))?.modulo ?? null
}

/** O endereço fica no site: não pertence a nenhuma funcionalidade, ou a dele está ligada. */
export function caminhoDisponivel(plataforma: Plataforma | null | undefined, endereco: string | null | undefined): boolean {
  const m = moduloDoCaminho(endereco)
  return m === null || moduloLigado(plataforma, m)
}
