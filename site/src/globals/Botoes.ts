import type { Field, GlobalConfig, TextField } from 'payload'

import { anyone, socioOnly } from '@/access/roles'
import { caixa, CAMPO_COR, POR_DEFEITO } from '@/fields/common'
import { auditGlobalChange } from '@/hooks/audit'
import { CATALOGO_BOTOES } from '@/lib/botoes-catalogo'

const OCULTO = '@/components/admin/Oculto#Oculto'
import { AA_TEXT, contrastRatio, HEX } from '@/lib/contrast'

/* Definições › Botões (pedido de 28-11-2026): todos os botões do website, o estilo de todos e
 * exceções por botão. Tudo começa em «Por defeito» (o design atual); lib/botoes.ts gera o CSS. */

const formatoCor = (v: unknown) => !v || (typeof v === 'string' && HEX.test(v)) || 'Use o formato #rrggbb ou escolha na paleta.'

const cor = (name: string, label: string, description: string): TextField => ({
  name,
  label,
  type: 'text',
  admin: { width: '33%', description, components: { Field: CAMPO_COR } },
  validate: formatoCor,
})

/** Cor do texto: com cor de fundo escolhida ao lado, tem de ter contraste AA com ela (WCAG 2.2). */
const corTexto = {
  ...cor('corTexto', 'Cor do texto', 'Vazio: «Por defeito». Com cor de fundo, tem de ter contraste AA.'),
  validate: ((v: unknown, { siblingData }: { siblingData?: { corFundo?: string | null } }) => {
    const f = formatoCor(v)
    if (f !== true || !v) return f
    const fundo = siblingData?.corFundo
    if (!fundo || !HEX.test(fundo)) return true
    const r = contrastRatio(String(v), fundo)
    return r >= AA_TEXT || `Contraste insuficiente com a cor de fundo (${fundo}): ${r.toFixed(2)}:1, mínimo ${AA_TEXT}:1 (WCAG AA).`
  }) as TextField['validate'],
} as Field

const cores = (): Field[] => [
  { type: 'row', fields: [cor('corFundo', 'Cor de fundo', 'Vazio: «Por defeito» (cor do Tema).'), corTexto, cor('corBorda', 'Cor da borda', 'Vazio: «Por defeito».')] },
]

const forma = (incluirNenhum: boolean): Field[] => [
  {
    type: 'row',
    fields: [
      {
        name: 'forma', label: 'Forma', type: 'select', defaultValue: POR_DEFEITO, admin: { width: '33%' },
        options: [
          { label: 'Por defeito (cantos de 4 px)', value: POR_DEFEITO },
          { label: 'Retângulo (cantos retos)', value: 'retangulo' },
          { label: 'Retângulo com cantos arredondados (definir os 4)', value: 'arredondado' },
        ],
      },
      {
        name: 'espessuraBorda', label: 'Espessura da borda', type: 'select', defaultValue: POR_DEFEITO, admin: { width: '33%' },
        options: [{ label: 'Por defeito (1 px)', value: POR_DEFEITO }, ...[0, 1, 2, 3, 4, 5, 6, 8].map((n) => ({ label: n ? `${n} px` : 'Sem borda (0 px)', value: String(n) }))],
      },
      {
        name: 'efeito', label: 'Efeito ao pressionar (rato, toque ou teclado)', type: 'select', defaultValue: POR_DEFEITO, admin: { width: '33%' },
        options: [
          { label: incluirNenhum ? 'Por defeito (o de todos os botões)' : 'Por defeito (sem efeito)', value: POR_DEFEITO },
          { label: 'Escurecer', value: 'escurecer' },
          { label: 'Encolher ligeiramente', value: 'encolher' },
          { label: 'Afundar 1 px', value: 'afundar' },
          ...(incluirNenhum ? [{ label: 'Sem efeito', value: 'nenhum' }] : []),
        ],
      },
    ],
  },
  {
    name: 'cantos',
    label: 'Cantos arredondados (px)',
    type: 'group',
    admin: { condition: (_: unknown, s: { forma?: string }) => s?.forma === 'arredondado' },
    fields: [
      {
        type: 'row',
        fields: (
          [
            ['superiorEsquerdo', 'Superior esquerdo'],
            ['superiorDireito', 'Superior direito'],
            ['inferiorDireito', 'Inferior direito'],
            ['inferiorEsquerdo', 'Inferior esquerdo'],
          ] as const
        ).map(([name, label]) => ({ name, label, type: 'number', min: 0, max: 48, defaultValue: 4, admin: { width: '25%', step: 1 } }) as Field),
      },
    ],
  },
]

export const Botoes: GlobalConfig = {
  slug: 'botoes',
  label: 'Botões',
  admin: {
    group: 'Definições',
    description: 'Cor, forma, borda e efeito ao pressionar dos botões do website. «Por defeito» mantém o design atual.',
  },
  versions: { max: 30 },
  access: { read: anyone, update: socioOnly },
  hooks: { afterChange: [auditGlobalChange] },
  fields: [
    caixa([{ name: 'lista', type: 'ui', admin: { components: { Field: '@/components/admin/ListaBotoes#ListaBotoes' } } }], { label: 'Botões' }),
    {
      name: 'todos', label: 'Forma, borda e efeito de todos os botões', type: 'group',
      admin: { className: 'wsb-caixa' },
      fields: forma(false),
    },
    {
      name: 'principais', label: 'Cores dos botões principais (cheios)', type: 'group',
      admin: { className: 'wsb-caixa', description: 'Os vazios ficam com as cores do Tema. Uma cor vale nos modos claro e escuro.' },
      fields: cores(),
    },
    {
      name: 'secundarios', label: 'Cores dos botões secundários (com contorno)', type: 'group',
      admin: { className: 'wsb-caixa', description: 'Os vazios ficam com as cores do Tema. Uma cor vale nos modos claro e escuro.' },
      fields: cores(),
    },
    // As duas listas editam-se na tabela de cima (ListaBotoes.tsx: Adicionar, Editar, Eliminar):
    // aqui não se mostram, para os botões aparecerem num só sítio.
    {
      name: 'especificos',
      label: 'Botões do website alterados',
      type: 'array',
      labels: { singular: 'Botão', plural: 'Botões' },
      admin: { components: { Field: OCULTO } },
      fields: [
        { name: 'botao', label: 'Botão', type: 'select', required: true, options: CATALOGO_BOTOES.map((b) => ({ label: `${b.nome} (${b.onde})`, value: b.id })) },
        ...forma(true),
        ...cores(),
      ],
    },
    {
      name: 'personalizados',
      label: 'Botões criados pelo escritório',
      type: 'array',
      labels: { singular: 'Botão', plural: 'Botões' },
      admin: { components: { Field: OCULTO } },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'nome', label: 'Nome no back-office', type: 'text', required: true, maxLength: 60, admin: { width: '50%', description: 'Para o reconhecer na lista e nas chamadas para ação. Não aparece no site.' } },
            {
              name: 'estilo', label: 'Estilo', type: 'select', required: true, defaultValue: 'principal', admin: { width: '50%' },
              options: [
                { label: 'Principal (cheio)', value: 'principal' },
                { label: 'Secundário (com contorno)', value: 'secundario' },
              ],
            },
          ],
        },
        {
          type: 'row',
          fields: [
            { name: 'texto', label: 'Texto do botão', type: 'text', required: true, localized: true, maxLength: 40, admin: { width: '50%', description: 'O que se lê no botão, em cada língua (ex.: «Pedir orçamento»).' } },
            {
              name: 'link', label: 'Ligação', type: 'text', required: true, admin: { width: '50%', description: 'Uma página do site (ex.: /contactos#formulario) ou um endereço https://.' },
              validate: (v: unknown) =>
                (typeof v === 'string' && (/^\/(?!\/)/.test(v) || /^https:\/\/\S+$/.test(v) || /^(mailto|tel):\S+$/.test(v))) ||
                'Escreva uma página do site a começar por / ou um endereço a começar por https://.',
            },
          ],
        },
        ...forma(true),
        ...cores(),
      ],
    },
  ],
}
