import type { GlobalConfig } from 'payload'

import { anyone, socioOnly } from '@/access/roles'
import { auditGlobalChange } from '@/hooks/audit'
import { caixa, soImagens } from '@/fields/common'
import { todosCopiadosDoPT } from '@/fields/localizacao'

export const Marca: GlobalConfig = {
  slug: 'marca',
  label: 'Marca',
  admin: {
    group: 'Definições',
    description:
      'Denominação, ícone do separador e imagem de partilha. O logotipo (com uma versão para o modo claro e outra para o modo escuro, em imagem PNG, JPG, WebP ou GIF, ou em vídeo) escolhe-se só em Menus > Início → Cabeçalho (logotipo).',
  },
  versions: { max: 30 },
  access: { read: anyone, update: socioOnly },
  hooks: { afterChange: [auditGlobalChange] },
  fields: [
    // Retângulo (pedido de 11-11-2026).
    // Por língua, com cópia do português (pedido de 27-11-2026): denominação, favicon e imagem de partilha.
    caixa(todosCopiadosDoPT([
      { name: 'nome', label: 'Denominação', type: 'text', required: true, defaultValue: 'Escritório Exemplo, Sociedade de Advogados' },
      {
        name: 'tituloSeparador',
        label: 'Texto do separador do navegador (página Início)',
        type: 'text',
        admin: { description: 'O que aparece no separador do navegador na página Início. Vazio, usa a denominação.' },
      },
      {
        name: 'sufixoSeparador',
        label: 'Texto do separador a seguir ao nome das outras páginas',
        type: 'text',
        admin: { description: 'Nas outras páginas, o separador mostra «Nome da página | este texto». Vazio, usa «Escritório Exemplo».' },
      },
      {
        name: 'favicon',
        label: 'Ícone do separador (favicon)',
        type: 'upload',
        relationTo: 'media',
        filterOptions: soImagens,
        admin: { description: 'Sem ele, o separador usa o logotipo do modo claro (Início → Cabeçalho), se for uma imagem.' },
      },
      {
        name: 'imagemPartilha',
        label: 'Imagem de partilha social (1200 × 630)',
        type: 'upload',
        relationTo: 'media',
        filterOptions: soImagens,
        admin: { description: 'Sem ela, as partilhas usam o logotipo do modo claro (Início → Cabeçalho), se for uma imagem.' },
      },
    ]), { label: 'Definições - Marca' }),
    // Antigos campos do logotipo (até 20-11-2026). O logotipo passou para Início →
    // Cabeçalho (lib/logotipo.ts) e o site já não os lê; ficam escondidos para não
    // apagar dados da base. Podem sair com uma migração que remova as colunas.
    { name: 'logotipo', type: 'upload', relationTo: 'media', admin: { hidden: true } },
    { name: 'logotipoEscuro', type: 'upload', relationTo: 'media', admin: { hidden: true } },
  ],
}
