/**
 * Quanto de uma ficha já está traduzido numa língua. Conta os textos
 * traduzíveis que têm conteúdo em português (texto, área de texto e texto
 * formatado) e vê quais têm, na outra língua, conteúdo diferente do português
 * (um texto copiado e ainda não traduzido conta como por traduzir). Imagens, vídeos,
 * ficheiros, endereços e slugs não contam: vazios, o site usa os do PT (ou o
 * slug gerado a partir do título traduzido).
 *
 * `dados` é a ficha lida com `locale=all`: cada campo traduzível vem como
 * { pt: …, en: … }.
 */
export type CampoInfo = {
  name?: string
  type: string
  localized?: boolean
  label?: unknown
  admin?: { custom?: Record<string, unknown> }
  fields?: CampoInfo[]
  tabs?: { name?: string; fields: CampoInfo[] }[]
  blocks?: { slug: string; fields: CampoInfo[] }[]
}

export type EstadoTraducao = {
  total: number
  traduzidos: number
  /** Por traduzir: vazios na língua (e iguais ao português, se ainda não contam). */
  emFalta: string[]
  /** Com texto em PT e vazios na língua. */
  vazios: string[]
  /** Iguais ao português (nomes próprios, «Civil», texto provisório, ou copiados e ainda por traduzir). */
  iguais: string[]
  /** Vazios em português: nada a traduzir. */
  vaziosPT: string[]
}

/**
 * iguaisContam: depois de a ficha ser traduzida (automática ou revista), um texto igual ao
 * português foi mantido assim de propósito (nome próprio, a mesma palavra, texto provisório)
 * e conta como traduzido. Antes disso, igual ao PT quer dizer «copiado, por traduzir».
 */
export type OpcoesEstado = { iguaisContam?: boolean }

const TIPOS_DE_TEXTO = new Set(['text', 'textarea', 'richText'])
/**
 * Marca dos campos por língua «com cópia do português» (contactos, nomes, ligações,
 * cores, números: `copiadoDoPT` em fields/localizacao.ts), em `admin.custom`, que
 * chega também ao back-office no navegador. Copiam-se do português e só mudam se o
 * escritório quiser outro valor nessa língua: não são texto para traduzir, não
 * contam como «por traduzir» nem vão ao tradutor automático.
 */
export const MARCA_COPIAR = 'copiar'
export const copiado = (c: CampoInfo) => Boolean(c.admin?.custom?.[MARCA_COPIAR])
/** Campo que continua em falta quando o texto da língua ainda é igual ao português. */
export const MARCA_TRADUZIR_IGUAIS = 'traduzirIguais'
const traduzirIguais = (c: CampoInfo) => Boolean(c.admin?.custom?.[MARCA_TRADUZIR_IGUAIS])
// blockName e id: nome e identificador internos de cada linha (Payload), nunca aparecem no site.
const NAO_CONTAM = new Set(['slug', 'endereco', 'url', 'link', 'blockName', 'id'])
const conta = (c: CampoInfo) => TIPOS_DE_TEXTO.has(c.type) && !!c.name && !NAO_CONTAM.has(c.name) && !/URL$/.test(c.name) && !copiado(c)

type No = { text?: unknown; children?: No[] }
const temTexto = (n: No | undefined): boolean =>
  !!n && ((typeof n.text === 'string' && n.text.trim() !== '') || (n.children ?? []).some(temTexto))

/** Há texto? No texto formatado (Lexical), parágrafos vazios não contam. */
export function temConteudo(v: unknown): boolean {
  if (v === null || v === undefined) return false
  if (typeof v === 'string') return v.trim() !== ''
  if (typeof v === 'object' && 'root' in (v as object)) return temTexto((v as { root?: No }).root)
  return true
}

const rotulo = (c: CampoInfo, caminho: string) => (typeof c.label === 'string' && c.label ? c.label : caminho)

type Linha = Record<string, unknown>
const linhaDe = (v: unknown): Linha | null => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Linha) : null)
const linhasDe = (v: unknown): unknown[] => (Array.isArray(v) ? v : [])

/**
 * Textos de uma linha de lista (ou bloco) por língua: `destino` é a linha na língua e `pt`
 * a linha do português na mesma posição. Sem linhas na língua (`destino` nulo), o site
 * mostra a lista do PT: todos os textos dela estão por traduzir.
 */
function contarNaLista(campos: CampoInfo[], destino: Linha | null, pt: Linha | null, e: EstadoTraducao, prefixo: string, opcoes: OpcoesEstado) {
  for (const c of campos) {
    if (!c.name) {
      if (c.type === 'tabs' && c.tabs) for (const t of c.tabs) contarNaLista(t.fields, destino, pt, e, prefixo, opcoes)
      else if (c.fields) contarNaLista(c.fields, destino, pt, e, prefixo, opcoes)
      continue
    }
    if (conta(c)) {
      const vPT = pt?.[c.name]
      const vL = destino?.[c.name]
      const nome = prefixo + rotulo(c, c.name)
      if (!temConteudo(vPT) && !temConteudo(vL)) continue
      e.total++
      if (!temConteudo(vL)) {
        e.vazios.push(nome)
        e.emFalta.push(nome)
      } else if (!temConteudo(vPT)) e.traduzidos++ // texto só desta língua
      else if (JSON.stringify(vL) === JSON.stringify(vPT)) {
        e.iguais.push(nome)
        if (opcoes.iguaisContam) e.traduzidos++
        else e.emFalta.push(nome)
      } else e.traduzidos++
      continue
    }
    if (c.type === 'group' && c.fields) {
      contarNaLista(c.fields, linhaDe(destino?.[c.name]), linhaDe(pt?.[c.name]), e, prefixo, opcoes)
    } else if ((c.type === 'array' || c.type === 'blocks') && c.name) {
      contarLinhas(c, destino ? destino[c.name] : undefined, pt?.[c.name], !destino, e, prefixo, opcoes)
    }
  }
}

/** Linhas de uma lista por língua (ou de uma lista dentro dela): as da língua, ou as do PT se `soPT`. */
function contarLinhas(c: CampoInfo, naLingua: unknown, doPT: unknown, soPT: boolean, e: EstadoTraducao, prefixo: string, opcoes: OpcoesEstado) {
  const linhasPT = linhasDe(doPT)
  const linhas = soPT ? linhasPT : linhasDe(naLingua)
  linhas.forEach((l, i) => {
    const linha = linhaDe(l)
    if (!linha) return
    const correspondente = linhaDe(linhasPT[i])
    const campos = c.type === 'array' ? c.fields : c.blocks?.find((b) => b.slug === linha.blockType)?.fields
    if (!campos) return
    // Nos blocos, só conta como o mesmo bloco do PT o do mesmo tipo, na mesma posição.
    const pt = soPT ? linha : c.type === 'blocks' && correspondente?.blockType !== linha.blockType ? null : correspondente
    contarNaLista(campos, soPT ? null : linha, pt, e, `${prefixo}${rotulo(c, c.name as string)} ${i + 1} › `, opcoes)
  })
}

function percorrer(campos: CampoInfo[], dados: unknown, lingua: string, base: string, e: EstadoTraducao, principal: string, prefixo = '', opcoes: OpcoesEstado = {}) {
  const obj = (dados && typeof dados === 'object' ? dados : {}) as Record<string, unknown>
  for (const c of campos) {
    const caminho = c.name ? (base ? `${base}.${c.name}` : c.name) : base
    if (c.localized && conta(c)) {
      const valores = (obj[c.name as string] ?? {}) as Record<string, unknown>
      const nome = prefixo + rotulo(c, caminho)
      if (!temConteudo(valores[principal])) {
        e.vaziosPT.push(nome)
        continue
      }
      e.total++
      if (!temConteudo(valores[lingua])) {
        e.vazios.push(nome)
        e.emFalta.push(nome)
      } else if (JSON.stringify(valores[lingua]) === JSON.stringify(valores[principal])) {
        // Igual ao português: logo depois de «Copiar do português» está por traduzir; depois de traduzida, foi mantido,
        // salvo nos campos marcados que continuam a exigir tradução.
        e.iguais.push(nome)
        if (opcoes.iguaisContam && !traduzirIguais(c)) e.traduzidos++
        else e.emFalta.push(nome)
      } else e.traduzidos++
      continue
    }
    // Listas e blocos inteiros por língua: as linhas da língua, comparadas com as do PT na mesma posição.
    if (c.localized && (c.type === 'array' || c.type === 'blocks') && c.name) {
      const valores = (obj[c.name] ?? {}) as Record<string, unknown>
      const naLingua = linhasDe(valores[lingua])
      contarLinhas(c, naLingua, valores[principal], naLingua.length === 0, e, prefixo, opcoes)
      continue
    }
    if (c.localized) continue // grupos inteiros por língua: fora da contagem
    if (c.type === 'tabs' && c.tabs) {
      for (const t of c.tabs) percorrer(t.fields, t.name ? obj[t.name] : obj, lingua, t.name ? (base ? `${base}.${t.name}` : t.name) : base, e, principal, prefixo, opcoes)
    } else if (c.type === 'array' && c.fields && c.name) {
      const linhas = Array.isArray(obj[c.name]) ? (obj[c.name] as unknown[]) : []
      linhas.forEach((l, i) => percorrer(c.fields as CampoInfo[], l, lingua, `${caminho}.${i + 1}`, e, principal, `${prefixo}${rotulo(c, c.name as string)} ${i + 1} › `, opcoes))
    } else if (c.type === 'blocks' && c.blocks && c.name) {
      const linhas = Array.isArray(obj[c.name]) ? (obj[c.name] as { blockType?: string }[]) : []
      linhas.forEach((l, i) => {
        const bloco = c.blocks?.find((b) => b.slug === l?.blockType)
        if (bloco) percorrer(bloco.fields, l, lingua, `${caminho}.${i + 1}`, e, principal, `${prefixo}${rotulo(c, c.name as string)} ${i + 1} › `, opcoes)
      })
    } else if (c.fields) {
      // group (com nome) ou row / collapsible (sem nome, mesmos dados)
      percorrer(c.fields, c.type === 'group' && c.name ? obj[c.name] : obj, lingua, c.type === 'group' ? caminho : base, e, principal, prefixo, opcoes)
    }
  }
}

export function estadoTraducao(campos: CampoInfo[], dados: unknown, lingua: string, principal = 'pt', opcoes: OpcoesEstado = {}): EstadoTraducao {
  const e: EstadoTraducao = { total: 0, traduzidos: 0, emFalta: [], vazios: [], iguais: [], vaziosPT: [] }
  if (lingua !== principal) percorrer(campos, dados, lingua, '', e, principal, '', opcoes)
  return e
}
