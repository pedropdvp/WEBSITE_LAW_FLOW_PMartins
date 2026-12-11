import { APIError, type Field, type GlobalBeforeChangeHook, type GlobalConfig } from 'payload'

import { anyone, socioOnly } from '@/access/roles'
import { caixa, CAMPO_COR } from '@/fields/common'
import { AA_TEXT, contrastRatio, HEX } from '@/lib/contrast'
import { auditGlobalChange } from '@/hooks/audit'

import { FONTE_MENU_INICIAL, FONTE_TEXTO_INICIAL, FONTE_TITULOS_INICIAL, FONTES_MENU, FONTES_TEXTO, FONTES_TITULOS } from '@/lib/fontes'

import { CORES_INICIAIS } from './tema-inicial'

/**
 * Cores do site com validação de contraste AA nos dois modos antes de gravar.
 * Valores por omissão: as cores iniciais (tema-inicial.ts), que o botão
 * "Repor as cores iniciais" volta a pôr no formulário.
 */

type Pair = { fg: string; bg: string; label: string; min: number }

const MODOS = ['claro', 'escuro'] as const

const color = (name: string, label: string, defaultValue: string): Field => ({
  name,
  label,
  type: 'text',
  required: true,
  defaultValue,
  admin: { components: { Field: CAMPO_COR } },
  validate: (v: unknown) =>
    typeof v === 'string' && HEX.test(v) ? true : 'Use o formato #rrggbb.',
})

const modo = (name: (typeof MODOS)[number], d: Readonly<Record<string, string>>): Field => ({
  name,
  label: name === 'claro' ? 'Modo claro' : 'Modo escuro',
  type: 'group',
  fields: [
    {
      type: 'row',
      fields: [
        color('fundo', 'Fundo', d.fundo),
        color('superficie', 'Superfície (cartões)', d.superficie),
      ],
    },
    {
      type: 'row',
      fields: [
        color('texto', 'Texto principal', d.texto),
        color('textoCorpo', 'Texto corrido', d.textoCorpo),
      ],
    },
    {
      type: 'row',
      fields: [
        color('botao', 'Botão principal', d.botao),
        color('textoBotao', 'Texto do botão', d.textoBotao),
      ],
    },
    {
      type: 'row',
      fields: [color('kicker', 'Etiquetas (kickers)', d.kicker)],
    },
  ],
})

export function pairsFor(m: Record<string, string>, nome: string): Pair[] {
  return [
    { fg: m.texto, bg: m.fundo, label: `${nome}: texto principal sobre o fundo`, min: AA_TEXT },
    { fg: m.textoCorpo, bg: m.fundo, label: `${nome}: texto corrido sobre o fundo`, min: AA_TEXT },
    {
      fg: m.textoCorpo,
      bg: m.superficie,
      label: `${nome}: texto corrido sobre os cartões`,
      min: AA_TEXT,
    },
    { fg: m.textoBotao, bg: m.botao, label: `${nome}: texto do botão principal`, min: AA_TEXT },
    { fg: m.kicker, bg: m.fundo, label: `${nome}: etiquetas sobre o fundo`, min: AA_TEXT },
  ]
}

export function contrastFailures(
  data: Record<string, Record<string, string> | undefined>,
): string[] {
  const out: string[] = []
  for (const m of MODOS) {
    const values = data[m]
    if (!values) continue
    for (const p of pairsFor(values, m === 'claro' ? 'Modo claro' : 'Modo escuro')) {
      if (!HEX.test(p.fg ?? '') || !HEX.test(p.bg ?? '')) continue
      const r = contrastRatio(p.fg, p.bg)
      if (r < p.min) out.push(`${p.label}: ${r.toFixed(2)}:1 (mínimo ${p.min}:1)`)
    }
  }
  return out
}

const validarContraste: GlobalBeforeChangeHook = ({ data }) => {
  const falhas = contrastFailures(data as Record<string, Record<string, string>>)
  if (falhas.length) {
    throw new APIError(`Contraste insuficiente (WCAG AA). ${falhas.join(' · ')}`, 400)
  }
  return data
}

export const Tema: GlobalConfig = {
  slug: 'tema',
  label: 'Tema',
  admin: {
    group: 'Definições',
    description: 'Cores e fontes do site.',
  },
  versions: { max: 30 },
  access: { read: anyone, update: socioOnly },
  hooks: { beforeChange: [validarContraste], afterChange: [auditGlobalChange] },
  fields: [
    // Retângulo (pedido de 11-11-2026).
    caixa([
      {
        type: 'tabs',
        tabs: [
          {
            label: 'Cores',
            description: 'Só grava combinações com contraste AA nos dois modos. O bronze fica reservado a traços e marcas.',
            fields: [
              {
                name: 'reporCores',
                type: 'ui',
                admin: { components: { Field: '@/components/admin/ReporCores#ReporCores' } },
              },
              modo('claro', CORES_INICIAIS.claro),
              modo('escuro', CORES_INICIAIS.escuro),
            ],
          },
          {
            label: 'Fontes',
            description: 'Depois de escolher, carregue em «Guardar» no topo da página: só então mudam no site, em todas as páginas. Alojadas no próprio site (sem pedidos à Google).',
            fields: [
              {
                type: 'row',
                fields: [
                  {
                    name: 'fonteTitulos',
                    label: 'Títulos',
                    type: 'select',
                    required: true,
                    defaultValue: FONTE_TITULOS_INICIAL,
                    options: FONTES_TITULOS.map((f) => ({ ...f })),
                    admin: { width: '33%', description: 'Títulos, números de destaque e nomes.' },
                  },
                  {
                    name: 'fonteTexto',
                    label: 'Texto',
                    type: 'select',
                    required: true,
                    defaultValue: FONTE_TEXTO_INICIAL,
                    options: FONTES_TEXTO.map((f) => ({ ...f })),
                    admin: { width: '33%', description: 'Texto corrido, botões e formulários.' },
                  },
                  {
                    name: 'fonteMenu',
                    label: 'Menu',
                    type: 'select',
                    required: true,
                    defaultValue: FONTE_MENU_INICIAL,
                    options: FONTES_MENU.map((f) => ({ ...f })),
                    admin: { width: '33%', description: 'Entradas do menu (topo e painel lateral).' },
                  },
                ],
              },
            ],
          },
        ],
      },
    ], { label: 'Definições - Tema do website' }),
  ],
}
