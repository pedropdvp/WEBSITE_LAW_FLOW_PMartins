import type { GlobalConfig } from 'payload'

import { anyone, socioOnly } from '@/access/roles'
import { fundoDaPagina } from '@/fields/common'
import { auditGlobalChange } from '@/hooks/audit'
import { textosPT } from '@/i18n/site/pt'

/** Nome de cada separador (uma secção de i18n/site/pt.ts). */
const SECCOES: Record<keyof typeof textosPT, string> = {
  comum: 'Geral',
  linguas: 'Seletor de idioma',
  tema: 'Modo claro e escuro',
  menu: 'Menu e barra do telemóvel',
  rodape: 'Rodapé',
  pesquisa: 'Pesquisa',
  media: 'Imagens, vídeos e notícias',
  inicio: 'Início',
  equipa: 'Equipa',
  areas: 'Áreas de prática',
  artigos: 'Artigos',
  contactos: 'Contactos',
  mapa: 'Mapa do site',
  erros: 'Páginas de erro',
  juridico: 'Páginas legais',
  formulario: 'Formulário de contacto',
  assistente: 'Assistente',
  agendamento: 'Agendamento',
}

/**
 * Definições › Textos do site: botões, rótulos, avisos e mensagens fixas do site,
 * por língua (seletor de língua no topo do back-office). Vazio, vale o texto
 * por omissão dessa língua (i18n/site). {nome}, {escritorio}… são substituídos
 * no site: mantenha-os ao alterar o texto.
 */
export const TextosSite: GlobalConfig = {
  slug: 'textos-site',
  label: 'Textos do site',
  admin: {
    group: 'Definições',
    description:
      'Botões, rótulos, avisos e mensagens fixas do site. Escolha a língua no topo; deixe vazio para usar o texto por omissão. Mantenha as palavras entre chavetas, como {nome} ou {escritorio}: o site troca-as pelo valor certo.',
  },
  versions: { max: 30 },
  access: { read: anyone, update: socioOnly },
  hooks: { afterChange: [auditGlobalChange] },
  // Um campo por secção (JSON por língua) e não um por texto: o PostgreSQL não lê mais de 50 campos traduzíveis
  // de uma tabela (json_build_object aceita até 100 argumentos). O formulário mostra um campo por texto (CampoTextosSite).
  fields: [
    {
      type: 'tabs',
      tabs: (Object.keys(SECCOES) as (keyof typeof textosPT)[]).map((seccao) => ({
        label: SECCOES[seccao],
        fields: [
          {
            name: seccao,
            type: 'json',
            localized: true,
            admin: { components: { Field: { path: '@/components/admin/CampoTextosSite#CampoTextosSite', clientProps: { seccao } } } },
          },
          // Fundo do Mapa do site e da página 404 (pedido de 16-12-2026): não têm página própria em Menus.
          ...(seccao === 'mapa' ? [fundoDaPagina('fundoMapa', 'Fundo do Mapa do site')] : []),
          ...(seccao === 'erros' ? [fundoDaPagina('fundoErros', 'Fundo da página 404')] : []),
        ],
      })),
    },
  ],
}
