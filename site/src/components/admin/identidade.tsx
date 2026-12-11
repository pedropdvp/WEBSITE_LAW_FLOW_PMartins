import React from 'react'

/**
 * Identidade da MOZAI no back-office, partilhada pelo menu lateral
 * (MenuLateralCliente) e pelo Painel (Painel): cor de cada área (grupo),
 * ícone de cada secção e ordem alfabética dentro de cada área.
 */

/** Ordem alfabética portuguesa (acentos incluídos: "Áreas" antes de "Biblioteca"). */
export const alfabetica = <T extends { rotulo: string }>(itens: T[]): T[] => [...itens].sort((x, y) => x.rotulo.localeCompare(y.rotulo, 'pt', { sensitivity: 'base' }))

/**
 * Ordem fixa das áreas no Painel e no menu lateral (pedidos de 04-11 e 05-11-2026).
 * Já não há "Coleções": os Links passaram para Definições.
 */
export const GRUPO_MENUS = 'Menus'
// Plataforma: plano, funcionalidades e faturação (Administrador da plataforma, pedido de 05-11-2026).
// CRM e ERP: as funcionalidades do LawFlow da pessoa (plano CRM/ERP, fase 4).
export const ORDEM_GRUPOS = [GRUPO_MENUS, 'Definições', 'Área reservada', 'CRM', 'ERP', 'Administração', 'Plataforma']

export const ordenarGrupos = <T extends { label: string }>(grupos: T[]): T[] => {
  const pos = (g: T) => {
    const i = ORDEM_GRUPOS.indexOf(g.label)
    return i === -1 ? ORDEM_GRUPOS.length : i
  }
  return [...grupos].sort((a, b) => pos(a) - pos(b))
}

/** A mesma ordem, para grupos com «rotulo» (menu lateral, com os grupos CRM e ERP do LawFlow). */
export const ordenarPorRotulo = <T extends { rotulo: string }>(grupos: T[]): T[] =>
  ordenarGrupos(grupos.map((g) => ({ ...g, label: g.rotulo }))).map(({ label: _label, ...g }) => g as unknown as T)

/** Cor de cada grupo (como na MOZAI): classe wsb-grupo--<chave> em custom.scss. */
export const COR_GRUPO: Record<string, string> = {
  Menus: 'indigo',
  Definições: 'ambar',
  'Área reservada': 'ceu',
  Administração: 'rosa',
  Plataforma: 'esmeralda',
  CRM: 'violeta',
  ERP: 'teal',
}

/** Ícones de traço fino (24 × 24), um por secção, com a cor da MOZAI. */
export const ICONES: Record<string, { cor: string; d: React.ReactNode }> = {
  links: { cor: 'esmeralda', d: <path d="M10 14a4 4 0 0 0 5.6 0l3-3a4 4 0 0 0-5.6-5.6l-1 1M14 10a4 4 0 0 0-5.6 0l-3 3a4 4 0 0 0 5.6 5.6l1-1" /> },
  paginas: { cor: 'violeta', d: <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5M9 13h6M9 17h4" /> },
  areas: { cor: 'indigo', d: <path d="M12 3v18M5 7h14M7 7l-3 7a3 3 0 0 0 6 0zM17 7l-3 7a3 3 0 0 0 6 0zM8 21h8" /> },
  advogados: { cor: 'ceu', d: <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M20 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8" /> },
  artigos: { cor: 'ambar', d: <path d="M4 4h16v16H4zM8 8h8M8 12h8M8 16h5" /> },
  media: { cor: 'esmeralda', d: <path d="M4 4h16v16H4zM4 16l5-5 4 4 2-2 5 5M15 9h.01" /> },
  inicio: { cor: 'indigo', d: <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z" /> },
  'pagina-contactos': { cor: 'ceu', d: <path d="M4 5h16v14H4zM4.5 6l7.5 6 7.5-6" /> },
  emails: { cor: 'rosa', d: <path d="M22 2 11 13M22 2l-7 20-4-9-9-4z" /> },
  cabecalho: { cor: 'indigo', d: <path d="M4 4h16v16H4zM4 9h16M7 6.5h3" /> },
  'pagina-sobre-nos': { cor: 'violeta', d: <path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 16v-5M12 8h.01" /> },
  'pagina-agendamento': { cor: 'esmeralda', d: <path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M8 14h3" /> },
  agendamentos: { cor: 'esmeralda', d: <path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M8 14h3" /> },
  rascunhos: { cor: 'ambar', d: <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h4M14 3v5h5M19 8v2M16.5 13.5l3 3L14 22h-3v-3z" /> },
  'pagina-politica-de-cookies': { cor: 'ambar', d: <path d="M12 3a9 9 0 1 0 9 9 3 3 0 0 1-3-3 3 3 0 0 1-3-3 3 3 0 0 1-3-3M8.5 13.5h.01M12 16h.01M15.5 14h.01M9 9h.01" /> },
  'pagina-politica-de-privacidade': { cor: 'rosa', d: <path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6zM10 11a2 2 0 1 1 4 0v1h-4zM9.5 12h5v4h-5z" /> },
  escritorios: { cor: 'ambar', d: <path d="M4 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16M16 9h2a2 2 0 0 1 2 2v10M3 21h18M8 7h4M8 11h4M8 15h4" /> },
  redirecionamentos: { cor: 'violeta', d: <path d="M4 12h12M12 6l6 6-6 6M20 5v14" /> },
  marca: { cor: 'rosa', d: <path d="M12 3l2.6 5.5 6 .8-4.4 4.2 1.1 6L12 16.6 6.7 19.5l1.1-6L3.4 9.3l6-.8z" /> },
  tema: { cor: 'ambar', d: <path d="M12 21a9 9 0 1 1 9-9c0 2.5-2 3-3.5 3H15a2 2 0 0 0-1 3.7A1.5 1.5 0 0 1 12 21M7.5 10.5h.01M12 7.5h.01M16.5 10.5h.01" /> },
  rodape: { cor: 'ceu', d: <path d="M4 4h16v16H4zM4 15h16M8 18h3" /> },
  idiomas: { cor: 'esmeralda', d: <path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /> },
  'redes-sociais': { cor: 'ceu', d: <path d="M18 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6M6 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6M18 22a3 3 0 1 0 0-6 3 3 0 0 0 0 6M8.6 13.5l6.8 4M15.4 6.5l-6.8 4" /> },
  documentos: { cor: 'ceu', d: <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM12 11v4M10 13h4" /> },
  users: { cor: 'rosa', d: <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M5 21a7 7 0 0 1 14 0" /> },
  organizacoes: { cor: 'indigo', d: <path d="M3 21h18M5 21V8l7-5 7 5v13M9 21v-6h6v6" /> },
  plataforma: { cor: 'esmeralda', d: <path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6" /> },
  'opcoes-mensais': { cor: 'ambar', d: <path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M9 15l2 2 4-4" /> },
  cobrancas: { cor: 'esmeralda', d: <path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6M9 16h3" /> },
  // Menus CRM e ERP (LawFlow, lib/lawflow-funcionalidades.ts).
  'lawflow-prazos': { cor: 'rosa', d: <path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 7v5l3 2" /> },
  'lawflow-tempo': { cor: 'teal', d: <path d="M10 2h4M12 14l3-3M12 22a8 8 0 1 0 0-16 8 8 0 0 0 0 16" /> },
  'lawflow-despesas': { cor: 'ambar', d: <path d="M19 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-4M21 11h-5a2 2 0 0 0 0 4h5z" /> },
  'lawflow-calculadora': { cor: 'violeta', d: <path d="M6 3h12v18H6zM9 7h6M9 12h.01M12 12h.01M15 12h.01M9 16h.01M12 16h.01M15 16h.01" /> },
  'lawflow-relatorios': { cor: 'ceu', d: <path d="M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6" /> },
  'lawflow-ia': { cor: 'indigo', d: <path d="M6 8h12v10H6zM12 4v4M9 13h.01M15 13h.01M3 12v3M21 12v3" /> },
  'registos-auditoria': { cor: 'violeta', d: <path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6zM9 12l2 2 4-4" /> },
}
const ICONE_OUTRO = { cor: 'indigo', d: <path d="M4 6h16M4 12h16M4 18h16" /> }

export function Icone({ slug }: { slug: string }) {
  const i = ICONES[slug] ?? ICONE_OUTRO
  return (
    <svg className={`wsb-menu-icone cor-${i.cor}`} viewBox="0 0 24 24" aria-hidden="true">
      {i.d}
    </svg>
  )
}

