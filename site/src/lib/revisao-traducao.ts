/**
 * Revisão das traduções (Definições › Traduções).
 *
 * Cada ficha tem, por língua (EN, FR, ES), um destes estados:
 * - sem registo: traduzida à mão pelo Sócio, ou ainda por traduzir;
 * - «automatica»: primeira versão do tradutor automático, por rever;
 * - «revista»: revista por um Assistente ou Advogado, à espera do OK do Sócio;
 * - «aprovada»: com o OK do Sócio.
 *
 * O site só mostra a tradução sem registo ou aprovada. Nos outros casos, essa
 * ficha aparece em português nessa língua (os textos; imagens e vídeos próprios
 * da língua continuam).
 *
 * Regras:
 * - «Traduzir automaticamente» (qualquer perfil que possa editar) → automatica;
 * - «Marcar como revista»: Assistente ou Advogado → revista; Sócio → aprovada;
 * - «Aprovar tradução»: só o Sócio → aprovada;
 * - um Assistente ou Advogado que grava a língua de uma ficha visível no site
 *   (sem registo ou aprovada) → revista: a alteração precisa do OK do Sócio.
 *   O Sócio grava sem mudar o estado.
 */
import { type CampoInfo } from './estado-traducao'

export const LINGUAS_REVISAO = ['en', 'fr', 'es'] as const
export type LinguaRevisao = (typeof LINGUAS_REVISAO)[number]
export const ehLinguaRevisao = (l: unknown): l is LinguaRevisao => LINGUAS_REVISAO.includes(l as LinguaRevisao)

export const ESTADOS = ['automatica', 'revista', 'aprovada'] as const
export type EstadoRevisao = (typeof ESTADOS)[number]

export const ROTULO_ESTADO: Record<EstadoRevisao, string> = {
  automatica: 'Tradução automática, por rever',
  revista: 'Revista, à espera do OK do Sócio',
  aprovada: 'Aprovada pelo Sócio',
}

export const visivelNoSite = (estado: EstadoRevisao | null | undefined) => !estado || estado === 'aprovada'

/** Estado depois de uma gravação feita à mão nessa língua. */
export function aposGravacao(estado: EstadoRevisao | null, socio: boolean): EstadoRevisao | null {
  if (socio) return estado
  return visivelNoSite(estado) ? 'revista' : estado
}

export type Acao = 'revista' | 'aprovar'

/** Estado depois de «Marcar como revista» ou «Aprovar tradução»; null = sem permissão. */
export function aposAcao(acao: Acao, socio: boolean): EstadoRevisao | null {
  if (acao === 'aprovar') return socio ? 'aprovada' : null
  return socio ? 'aprovada' : 'revista'
}

/* ---------- Ficha («alvo») ---------- */

export type Alvo = { tipo: 'colecao'; slug: string; id: string } | { tipo: 'global'; slug: string }

export const alvoDeColecao = (slug: string, id: string | number) => `${slug}:${id}`
export const alvoDeGlobal = (slug: string) => `global:${slug}`

export function lerAlvo(valor: unknown): Alvo | null {
  if (typeof valor !== 'string') return null
  const m = /^([a-z0-9-]+):([A-Za-z0-9-]+)$/.exec(valor)
  if (!m) return null
  return m[1] === 'global' ? { tipo: 'global', slug: m[2] } : { tipo: 'colecao', slug: m[1], id: m[2] }
}

/* ---------- O site em português enquanto a tradução não estiver aprovada ---------- */

type Obj = Record<string, unknown>
const objeto = (v: unknown): Obj | null => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Obj) : null)
const TEXTO = new Set(['text', 'textarea', 'richText', 'json'])

/**
 * Repõe em `doc` (lido numa língua por aprovar) os textos traduzíveis do
 * português (`pt`, lido com profundidade 0). Imagens, vídeos e ligações a outras
 * fichas ficam como estão. Inclui o slug, para as ligações usarem o endereço português.
 */
export function reporTextosPT(campos: CampoInfo[], doc: Obj, pt: Obj | null) {
  for (const c of campos) {
    const nome = c.name
    if (c.localized && nome) {
      if (TEXTO.has(c.type) && pt && nome in pt) doc[nome] = pt[nome]
      // Listas e blocos inteiros por língua: a lista do português (com os seus textos e imagens).
      else if ((c.type === 'array' || c.type === 'blocks') && pt && nome in pt) doc[nome] = pt[nome]
      continue
    }
    const doPT = nome ? objeto(pt)?.[nome] : pt
    if (c.type === 'tabs' && c.tabs) {
      for (const t of c.tabs) {
        if (t.name) {
          const alvo = objeto(doc[t.name])
          if (alvo) reporTextosPT(t.fields, alvo, objeto(objeto(pt)?.[t.name]))
        } else reporTextosPT(t.fields, doc, pt)
      }
    } else if ((c.type === 'array' || c.type === 'blocks') && nome && Array.isArray(doc[nome])) {
      const linhasPT = Array.isArray(doPT) ? doPT : []
      ;(doc[nome] as unknown[]).forEach((l, i) => {
        const linha = objeto(l)
        if (!linha) return
        const linhaPT = objeto(linhasPT.find((x) => objeto(x)?.id === linha.id) ?? linhasPT[i])
        const campos = c.type === 'array' ? c.fields : c.blocks?.find((b) => b.slug === linha.blockType)?.fields
        if (campos) reporTextosPT(campos, linha, linhaPT)
      })
    } else if (c.fields) {
      if (c.type === 'group' && nome) {
        const alvo = objeto(doc[nome])
        if (alvo) reporTextosPT(c.fields, alvo, objeto(doPT))
      } else reporTextosPT(c.fields, doc, objeto(doPT))
    }
  }
}
