/**
 * Rascunhos para aprovação: comparação "antes" (versão publicada) e "depois"
 * (rascunho), campo a campo, em texto simples, para o Sócio ver o que muda.
 * Funções puras: correm no servidor (hook) e no navegador (realce das palavras).
 */
import type { Field } from 'payload'

/** Coleções com rascunhos que precisam da aprovação do Sócio, com o nome que aparece no back-office. */
export const COLECOES_COM_APROVACAO: Record<string, string> = {
  paginas: 'Página',
  areas: 'Áreas de prática',
  advogados: 'Equipa',
  artigos: 'Artigos & Publicações',
}

export type Alteracao = { campo: string; antes: string; depois: string }

const IGNORAR = new Set(['id', 'createdAt', 'updatedAt', 'deletedAt', '_status', 'avisoRascunho', 'blockName'])

type No = { type?: string; text?: string; children?: No[] }
const BLOCOS_LEXICAL = new Set(['paragraph', 'heading', 'listitem', 'quote', 'list', 'tablerow'])

/** Texto simples de um campo de texto formatado (Lexical). */
export function lexicalParaTexto(valor: unknown): string {
  const raiz = (valor as { root?: No } | null)?.root
  if (!raiz) return ''
  const linhas: string[] = []
  let atual = ''
  const visitar = (n: No) => {
    if (n.type === 'text') atual += n.text ?? ''
    else if (n.type === 'linebreak') atual += '\n'
    for (const c of n.children ?? []) visitar(c)
    if (n.type && BLOCOS_LEXICAL.has(n.type) && n.type !== 'list') {
      if (atual.trim()) linhas.push(atual.trim())
      atual = ''
    }
  }
  visitar(raiz)
  if (atual.trim()) linhas.push(atual.trim())
  return linhas.join('\n')
}

const rotulo = (f: { name?: string; label?: unknown }): string =>
  typeof f.label === 'string' ? f.label : f.name ? f.name.charAt(0).toUpperCase() + f.name.slice(1) : ''

const dataPT = (v: unknown) => {
  const d = new Date(String(v))
  return Number.isNaN(d.getTime()) ? String(v) : d.toLocaleString('pt-PT', { dateStyle: 'short', timeStyle: 'short', timeZone: 'Europe/Lisbon' })
}

function opcao(f: Field, v: unknown): string {
  const opcoes = ('options' in f ? f.options : []) as (string | { label: unknown; value: string })[]
  const um = (x: unknown) => {
    const o = opcoes.find((op) => (typeof op === 'string' ? op : op.value) === x)
    return o && typeof o === 'object' && typeof o.label === 'string' ? o.label : String(x)
  }
  return Array.isArray(v) ? v.map(um).join(', ') : um(v)
}

function referencia(v: unknown): string {
  const um = (x: unknown): string => {
    if (x == null) return ''
    if (typeof x === 'object') {
      const o = x as Record<string, unknown>
      if ('value' in o && 'relationTo' in o) return um(o.value)
      return String(o.nome ?? o.titulo ?? o.title ?? o.filename ?? o.alt ?? `#${String(o.id ?? '')}`)
    }
    return `#${String(x)}`
  }
  return Array.isArray(v) ? v.map(um).filter(Boolean).join(', ') : um(v)
}

/** Valor de um campo simples, em texto. */
function textoDe(f: Field, v: unknown): string {
  if (v == null || v === '') return ''
  switch (f.type) {
    case 'richText':
      return lexicalParaTexto(v)
    case 'checkbox':
      return v ? 'Sim' : 'Não'
    case 'select':
    case 'radio':
      return opcao(f, v)
    case 'date':
      return dataPT(v)
    case 'relationship':
    case 'upload':
      return referencia(v)
    case 'json':
    case 'point':
      return JSON.stringify(v)
    default:
      return Array.isArray(v) ? v.join(', ') : String(v)
  }
}

/**
 * Planifica um documento: cada campo com conteúdo passa a "Rótulo › Sub-rótulo" → texto.
 * Grupos, linhas, separadores, listas (arrays) e blocos entram com o caminho no rótulo.
 */
export function planificar(fields: Field[], doc: Record<string, unknown> | null | undefined, prefixo = ''): Map<string, { campo: string; texto: string }> {
  const out = new Map<string, { campo: string; texto: string }>()
  if (!doc) return out
  const juntar = (a: string, b: string) => (a ? `${a} › ${b}` : b)
  const adicionar = (m: Map<string, { campo: string; texto: string }>) => m.forEach((v, k) => out.set(k, v))

  for (const f of fields) {
    if (f.type === 'ui') continue
    if ('name' in f && f.name && IGNORAR.has(f.name)) continue
    if (f.type === 'row' || f.type === 'collapsible') {
      adicionar(planificar(f.fields, doc, prefixo))
      continue
    }
    if (f.type === 'tabs') {
      for (const t of f.tabs) {
        if ('name' in t && t.name) adicionar(planificar(t.fields, doc[t.name] as Record<string, unknown>, juntar(prefixo, rotulo(t))))
        else adicionar(planificar(t.fields, doc, prefixo))
      }
      continue
    }
    if (!('name' in f) || !f.name) continue
    const nome = juntar(prefixo, rotulo(f))
    const v = doc[f.name]
    if (f.type === 'group') {
      adicionar(planificar(f.fields, v as Record<string, unknown>, nome))
      continue
    }
    if (f.type === 'array') {
      ;((v as Record<string, unknown>[]) ?? []).forEach((item, i) => adicionar(planificar(f.fields, item, `${nome} ${i + 1}`)))
      continue
    }
    if (f.type === 'blocks') {
      ;((v as Record<string, unknown>[]) ?? []).forEach((item, i) => {
        const bloco = (f.blocks ?? []).find((b) => b.slug === item?.blockType)
        if (!bloco) return
        const nomeBloco = typeof bloco.labels?.singular === 'string' ? bloco.labels.singular : bloco.slug
        adicionar(planificar(bloco.fields, item, `${nome} ${i + 1} (${nomeBloco})`))
      })
      continue
    }
    const texto = textoDe(f, v)
    if (texto) out.set(nome, { campo: nome, texto })
  }
  return out
}

/** Campos que mudam entre a versão publicada e o rascunho, pela ordem do formulário. */
export function compararDocs(fields: Field[], antes: Record<string, unknown> | null | undefined, depois: Record<string, unknown> | null | undefined): Alteracao[] {
  const a = planificar(fields, antes)
  const d = planificar(fields, depois)
  const chaves = [...d.keys(), ...[...a.keys()].filter((k) => !d.has(k))]
  return chaves
    .map((k) => ({ campo: k, antes: a.get(k)?.texto ?? '', depois: d.get(k)?.texto ?? '' }))
    .filter((x) => x.antes !== x.depois)
}

export type Pedaco = { tipo: 'igual' | 'removido' | 'adicionado'; texto: string }

/** Diferença palavra a palavra (LCS), para realçar o que sai e o que entra. */
export function diffPalavras(antes: string, depois: string): Pedaco[] {
  const a = antes.split(/(\s+)/).filter(Boolean)
  const b = depois.split(/(\s+)/).filter(Boolean)
  // Textos muito longos: mostra o bloco inteiro como substituído (evita uma tabela enorme).
  if (a.length * b.length > 4_000_000) {
    return [
      ...(antes ? [{ tipo: 'removido' as const, texto: antes }] : []),
      ...(depois ? [{ tipo: 'adicionado' as const, texto: depois }] : []),
    ]
  }
  const m = a.length
  const n = b.length
  const lcs: Uint32Array[] = Array.from({ length: m + 1 }, () => new Uint32Array(n + 1))
  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      lcs[i][j] = a[i] === b[j] ? lcs[i + 1][j + 1] + 1 : Math.max(lcs[i + 1][j], lcs[i][j + 1])
    }
  }
  const out: Pedaco[] = []
  const por = (tipo: Pedaco['tipo'], texto: string) => {
    const ultimo = out[out.length - 1]
    if (ultimo?.tipo === tipo) ultimo.texto += texto
    else out.push({ tipo, texto })
  }
  let i = 0
  let j = 0
  while (i < m && j < n) {
    if (a[i] === b[j]) {
      por('igual', a[i])
      i++
      j++
    } else if (lcs[i + 1][j] >= lcs[i][j + 1]) por('removido', a[i++])
    else por('adicionado', b[j++])
  }
  while (i < m) por('removido', a[i++])
  while (j < n) por('adicionado', b[j++])
  return out
}
