/**
 * Textos fixos do site por língua (pt.ts é a referência). O chinês, ainda
 * desligado, usa os textos em inglês.
 */
import type { LinguaSite } from '@/lib/rotas'

import { textosEN } from './en'
import { textosES } from './es'
import { textosFR } from './fr'
import { type Textos, textosPT } from './pt'

export type { Textos }

export const TEXTOS: Record<LinguaSite, Textos> = { pt: textosPT, en: textosEN, fr: textosFR, es: textosES, zh: textosEN }

/** Substitui {nome}, {escritorio}… pelos valores. Variáveis em falta ficam vazias. */
export function fmt(texto: string, vars: Record<string, string | number | null | undefined> = {}): string {
  return texto.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ''))
}

/**
 * Textos da língua com o que o escritório escreveu no back-office (Definições ›
 * Textos do site, nessa língua). Campo vazio = texto do dicionário dessa
 * língua (nunca o português de outra língua).
 */
export function juntarTextos(base: Textos, doBackoffice: unknown): Textos {
  const extra = (doBackoffice && typeof doBackoffice === 'object' ? doBackoffice : {}) as Record<string, Record<string, unknown> | undefined>
  const r = {} as Record<string, Record<string, string>>
  for (const [seccao, textos] of Object.entries(base)) {
    r[seccao] = { ...textos }
    for (const chave of Object.keys(textos)) {
      const v = extra[seccao]?.[chave]
      if (typeof v === 'string' && v.trim()) r[seccao][chave] = v.trim()
    }
  }
  return r as Textos
}

const LOCALE_INTL: Record<LinguaSite, string> = { pt: 'pt-PT', en: 'en-GB', fr: 'fr-FR', es: 'es-ES', zh: 'zh-CN' }

/** "2026-10-28T…" → "28 de outubro de 2026" / "28 October 2026" (hora de Lisboa). */
export function dataLonga(iso: string | null | undefined, lingua: LinguaSite): string | null {
  if (!iso) return null
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? null : d.toLocaleDateString(LOCALE_INTL[lingua], { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Lisbon' })
}

/**
 * Campo do back-office com texto por omissão em português (ex.: título do
 * rodapé «Chegue até nós»): noutra língua, sem tradução, o recurso ao PT
 * devolveria esse texto em português. Se o valor for ainda o texto por
 * omissão (ou vazio), vale o texto da língua.
 */
export function porOmissao(valor: string | null | undefined, padraoPT: string, traduzido: string): string {
  const v = valor?.trim()
  return v && v !== padraoPT ? v : traduzido
}

/** Nome curto do escritório para {escritorio}: a denominação até à primeira vírgula («Escritório Exemplo, Sociedade de Advogados» → «Escritório Exemplo»). */
export const nomeCurto = (denominacao: string | null | undefined, porOmissao = 'Escritório Exemplo') =>
  (denominacao || porOmissao).split(',')[0].trim() || porOmissao
