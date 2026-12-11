/**
 * Todos os botões do website (Definições › Botões, pedido de 28-11-2026). Cada botão tem no site o
 * atributo data-botao com este id; um botão novo no site entra também aqui, para aparecer na lista e
 * poder ser alterado sozinho. Sem dependências do servidor: também é lido no back-office.
 */
export type BotaoDoSite = { id: string; nome: string; onde: string; estilo: 'principal' | 'secundario' | 'principal ou secundário' }

export const CATALOGO_BOTOES: readonly BotaoDoSite[] = [
  { id: 'marcar-topo', nome: '«Marcar consulta» do cabeçalho', onde: 'Todas as páginas (topo)', estilo: 'principal' },
  { id: 'destaque-inicio', nome: 'Botões do destaque', onde: 'Início', estilo: 'principal ou secundário' },
  { id: 'menu-movel-marcar', nome: '«Marcar consulta» do menu do telemóvel', onde: 'Menu do telemóvel', estilo: 'principal' },
  { id: 'menu-movel-pesquisa', nome: '«Pesquisar» do menu do telemóvel', onde: 'Menu do telemóvel', estilo: 'secundario' },
  { id: 'area-marcar', nome: '«Marcar consulta» da área', onde: 'Página de cada área de prática', estilo: 'principal' },
  { id: 'assistente-marcar', nome: 'Botão do assistente «Encontre o advogado certo»', onde: 'Áreas de Prática', estilo: 'principal' },
  { id: 'advogado-marcar', nome: '«Marcar consulta» do advogado', onde: 'Página de cada advogado', estilo: 'principal' },
  { id: 'artigos-filtrar', nome: '«Filtrar»', onde: 'Artigos & Publicações', estilo: 'principal' },
  { id: 'artigos-limpar', nome: '«Limpar filtros»', onde: 'Artigos & Publicações', estilo: 'secundario' },
  { id: 'artigo-original', nome: '«Ler o artigo original»', onde: 'Página de cada artigo', estilo: 'principal' },
  { id: 'artigo-pdf', nome: '«Descarregar PDF»', onde: 'Página de cada artigo', estilo: 'secundario' },
  { id: 'artigo-marcar', nome: '«Marcar consulta» do artigo', onde: 'Página de cada artigo', estilo: 'secundario' },
  { id: 'agendamento-enviar', nome: 'Enviar o pedido de marcação', onde: 'Agendamento', estilo: 'principal' },
  { id: 'agendamento-contactos', nome: '«Contactos» da marcação', onde: 'Agendamento', estilo: 'secundario' },
  { id: 'contacto-enviar', nome: '«Enviar» do formulário', onde: 'Contactos', estilo: 'principal' },
  { id: 'bloco-chamada', nome: 'Botão das chamadas para ação', onde: 'Páginas com blocos (Sobre Nós, Honorários…)', estilo: 'principal' },
  { id: 'pagina-404', nome: 'Botões da página «não encontrada»', onde: 'Página 404', estilo: 'principal ou secundário' },
  { id: 'erro-repetir', nome: '«Tentar novamente»', onde: 'Página de erro', estilo: 'principal' },
  { id: 'erro-inicio', nome: '«Voltar ao início»', onde: 'Página de erro', estilo: 'secundario' },
]
