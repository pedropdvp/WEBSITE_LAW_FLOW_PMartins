/**
 * Páginas do site cujo endereço (slug) não se pode mudar, porque os botões do
 * back-office, os links e o menu do site dependem dele. Continuam guardadas na
 * coleção Páginas (blocos, rascunhos, versões).
 *
 * - botao: tem botão próprio em Menus (e por isso sai da lista "Menu");
 * - lista: aparece na lista "Menu" (Menus > Menu).
 */
export const PAGINAS_FIXAS = [
  { slug: 'sobre-nos', rotulo: 'Sobre Nós', botao: true, lista: false },
  // Textos da página /agendamento: editam-se a partir de Menus > Agendamentos.
  { slug: 'agendamento', rotulo: 'Página Agendamento', botao: false, lista: false },
  // As políticas editam-se em Definições > Links, no botão «Editar página» de cada link (pedido de 05-11-2026).
  { slug: 'politica-de-cookies', rotulo: 'Política de Cookies', botao: false, lista: false },
  { slug: 'politica-de-privacidade', rotulo: 'Política de Privacidade', botao: false, lista: false },
  // Título e introdução das páginas de lista /artigos, /equipa e /areas-de-pratica: editam-se no topo da lista respetiva.
  { slug: 'artigos', rotulo: 'Página Artigos & Publicações', botao: false, lista: false },
  { slug: 'equipa', rotulo: 'Página Equipa', botao: false, lista: false },
  { slug: 'areas-de-pratica', rotulo: 'Página Áreas de prática', botao: false, lista: false },
] as const

export const SLUGS_FIXOS: readonly string[] = PAGINAS_FIXAS.map((p) => p.slug)

/**
 * Agendamento nos menus do topo e do rodapé: aparece quando a página
 * "agendamento" está publicada e visível (Menus > Agendamentos), na
 * posição 50 (entre Áreas de Prática, 40, e Artigos & Publicações, 60).
 * Não há link próprio em Links (pedido de 04-11-2026).
 */
export const MENUS_COM_AGENDAMENTO: readonly string[] = ['menu-topo', 'menu-rodape']
export const ORDEM_AGENDAMENTO_MENU = 50
export const ehAgendamento = (endereco: string | null | undefined) =>
  /^\/agendamento\/?(?:[?#].*)?$/.test((endereco ?? '').trim())

/** Fora da lista "Menu": as páginas fixas que se editam noutro sítio e "contactos" (Menus > Contactos). */
export const FORA_DA_LISTA_PAGINAS: readonly string[] = [...PAGINAS_FIXAS.filter((p) => !p.lista).map((p) => p.slug), 'contactos']

/**
 * Páginas de lista (/artigos, /equipa, /areas-de-pratica): o título grande e a
 * introdução vêm da página com o mesmo endereço (Menus > Artigos, Equipa,
 * Áreas de prática > "Página …: título e introdução"). Sem essa página, o site
 * mostra estes textos, que são também os iniciais ao criá-la.
 */
export const PAGINAS_DE_LISTA = {
  artigos: { seccao: 'Artigos & Publicações', titulo: 'Opinião, alertas legislativos e media', introducao: '' },
  equipa: { seccao: 'Equipa', titulo: 'Os advogados da Escritório Exemplo', introducao: '' },
  'areas-de-pratica': {
    seccao: 'Áreas de prática',
    titulo: 'Áreas de prática',
    introducao:
      'Em diversas áreas do direito, prestamos aconselhamento especializado e multidisciplinar. Escolha a área ou responda a três perguntas para encontrar o advogado certo.',
  },
} as const

export type PaginaDeLista = keyof typeof PAGINAS_DE_LISTA

/** O texto provisório do seed (lorem ipsum) não substitui os textos do site. */
export const ehTextoProvisorio = (t: string | null | undefined) => /^\s*lorem ipsum/i.test(t ?? '')