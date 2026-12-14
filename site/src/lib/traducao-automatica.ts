/**
 * Tradução automática de uma ficha (funções puras; o pedido ao tradutor e a
 * gravação estão em collections/Traducoes.ts).
 *
 * Percorre os campos traduzíveis com os dados em português e na língua de
 * destino (lidos sem recurso ao PT) e junta um pedido por texto que falta:
 * vazio na língua, ou ainda igual ao português (depois de «Copiar do
 * português»). O que já foi traduzido à mão fica como está.
 *
 * - Texto e área de texto: um pedido por campo.
 * - Texto formatado (Lexical): um pedido por parágrafo, título ou item de lista,
 *   com cada pedaço de texto entre marcas <x0>…</x0>, para manter o negrito, o
 *   itálico e as ligações no sítio.
 * - Textos do site (JSON por secção): um pedido por texto alterado em PT.
 * - Listas e blocos inteiros por língua, vazios no destino: copia-se a estrutura
 *   portuguesa e traduzem-se os textos lá dentro.
 *
 * Slugs, endereços, imagens, vídeos e ficheiros não se traduzem: vazios, o site
 * usa os do PT (o slug gera-se do título traduzido ao gravar).
 */
import { type CampoInfo, copiado, MARCA_TRADUZIR_IGUAIS, temConteudo } from './estado-traducao'

export type Pedido = { texto: string; aplicar: (traduzido: string) => void }
export type Recolha = { pedidos: Pedido[]; tocados: Set<string>; caracteres: number }

type Obj = Record<string, unknown>
type CampoTraducao = CampoInfo & { hasMany?: boolean }

const TIPOS_DE_TEXTO = new Set(['text', 'textarea'])
// id: o Payload acrescenta-o como texto a cada lista e bloco; cada língua tem de ter o seu.
const NAO_TRADUZIR = new Set(['slug', 'endereco', 'url', 'link', 'blockName', 'id'])
// Campos «com cópia do português» (contactos, nomes, ligações, cores): copiam-se do PT, nunca vão ao tradutor.
const traduzivel = (c: CampoTraducao) => !!c.name && !NAO_TRADUZIR.has(c.name) && !/URL$/.test(c.name) && !c.hasMany && !copiado(c)

export const escaparXML = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
export const desescaparXML = (s: string) =>
  s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&')

const igual = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)
const objeto = (v: unknown): Obj | null => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Obj) : null)

/** Cópia sem os `id` das linhas: o Payload cria ids novos para a língua de destino. */
function semIds<T>(v: T): T {
  if (Array.isArray(v)) return v.map(semIds) as T
  const o = objeto(v)
  if (!o) return v
  const r: Obj = {}
  for (const [k, x] of Object.entries(o)) if (k !== 'id') r[k] = semIds(x)
  return r as T
}

/* ---------- Texto formatado (Lexical) ---------- */

type NoLexical = { type?: string; text?: string; children?: NoLexical[] }
const EM_LINHA = new Set(['link', 'autolink'])

function textosEmLinha(no: NoLexical, saida: NoLexical[]) {
  for (const f of no.children ?? []) {
    if (f.type === 'text') saida.push(f)
    else if (EM_LINHA.has(f.type ?? '')) textosEmLinha(f, saida)
  }
}

/** Cada bloco (parágrafo, título, item de lista, citação) com os seus pedaços de texto, pela ordem. */
function blocosLexical(no: NoLexical, saida: NoLexical[][]) {
  const textos: NoLexical[] = []
  for (const f of no.children ?? []) {
    if (f.type === 'text') textos.push(f)
    else if (EM_LINHA.has(f.type ?? '')) textosEmLinha(f, textos)
    else if (f.children) blocosLexical(f, saida)
  }
  if (textos.some((t) => typeof t.text === 'string' && t.text.trim() !== '')) saida.push(textos)
}

const MARCA = /<x(\d+)>([\s\S]*?)<\/x\1>/g

/** Pedidos para um valor Lexical; a tradução é escrita em `copia` (já guardada no destino). */
function pedidosLexical(copia: { root?: NoLexical }, pedidos: Pedido[]) {
  const blocos: NoLexical[][] = []
  if (copia.root) blocosLexical(copia.root, blocos)
  for (const textos of blocos) {
    const texto = textos.map((t, i) => `<x${i}>${escaparXML(t.text ?? '')}</x${i}>`).join('')
    pedidos.push({
      texto,
      aplicar: (traduzido) => {
        const partes = new Map<number, string>()
        for (const m of traduzido.matchAll(MARCA)) partes.set(Number(m[1]), desescaparXML(m[2]))
        if (partes.size === textos.length) {
          textos.forEach((t, i) => (t.text = partes.get(i) ?? ''))
        } else {
          // O tradutor perdeu marcas: o bloco fica todo no primeiro pedaço, sem formatação a meio.
          const tudo = desescaparXML(traduzido.replace(/<\/?x\d+>/g, ''))
          textos.forEach((t, i) => (t.text = i === 0 ? tudo : ''))
        }
      },
    })
  }
}

/* ---------- Percurso dos campos ---------- */

type Contexto = { pedidos: Pedido[]; tocados: Set<string>; caracteres: number; iguaisMantidos: boolean }

function pedirTexto(ctx: Contexto, valorPT: string, escrever: (t: string) => void) {
  ctx.caracteres += valorPT.length
  ctx.pedidos.push({ texto: escaparXML(valorPT), aplicar: (t) => escrever(desescaparXML(t)) })
}

function precisa(pt: unknown, destino: unknown, ctx: Contexto, traduzirIguais = false): boolean {
  if (!temConteudo(pt)) return false
  if (!temConteudo(destino)) return true
  // Igual ao português: por traduzir, exceto numa ficha já traduzida (nome próprio, a mesma palavra),
  // salvo nos campos marcados que têm de continuar a poder traduzir-se.
  return igual(pt, destino) && (traduzirIguais || !ctx.iguaisMantidos)
}

function linhaCorrespondente(linhasPT: unknown[], linha: Obj, i: number): Obj | null {
  const id = linha.id
  const porId = id != null ? linhasPT.find((l) => objeto(l)?.id === id) : undefined
  return objeto(porId ?? linhasPT[i])
}

function percorrer(campos: CampoTraducao[], pt: Obj | null, destino: Obj, ctx: Contexto, topo: string | null, forcar: boolean) {
  for (const c of campos) {
    const nome = c.name
    const chave = topo ?? nome ?? null
    const marcar = () => chave && ctx.tocados.add(chave)
    // Campos sem nome (linhas, caixas, separadores) guardam os dados no objeto de cima.
    const doPT = nome ? pt?.[nome] : pt

    if ((c.localized || forcar) && nome && traduzivel(c)) {
      if (TIPOS_DE_TEXTO.has(c.type)) {
        if (typeof doPT === 'string' && precisa(doPT, destino[nome], ctx, Boolean(c.admin?.custom?.[MARCA_TRADUZIR_IGUAIS]))) {
          pedirTexto(ctx, doPT, (t) => (destino[nome] = t))
          marcar()
        }
        continue
      }
      if (c.type === 'richText') {
        if (precisa(doPT, destino[nome], ctx)) {
          const copia = structuredClone(doPT) as { root?: NoLexical }
          destino[nome] = copia
          const antes = ctx.pedidos.length
          pedidosLexical(copia, ctx.pedidos)
          for (const p of ctx.pedidos.slice(antes)) ctx.caracteres += p.texto.replace(/<\/?x\d+>/g, '').length
          marcar()
        }
        continue
      }
      if (c.type === 'json' && c.localized) {
        // Textos do site: { chave: texto } por secção.
        const textosPT = objeto(doPT)
        if (!textosPT) continue
        const alvo = { ...(objeto(destino[nome]) ?? {}) }
        let algum = false
        for (const [k, v] of Object.entries(textosPT)) {
          if (typeof v === 'string' && precisa(v, alvo[k], ctx)) {
            pedirTexto(ctx, v, (t) => (alvo[k] = t))
            algum = true
          }
        }
        if (algum) {
          destino[nome] = alvo
          marcar()
        }
        continue
      }
    }

    // Lista, blocos ou grupo inteiros por língua. Vazios no destino: estrutura do PT, textos traduzidos.
    // Já com linhas na língua (ex.: copiadas do PT): traduzem-se os textos ainda iguais aos do PT na
    // mesma posição; os já traduzidos ou escritos à mão ficam.
    if (c.localized && nome && (c.type === 'array' || c.type === 'blocks' || c.type === 'group')) {
      const vazio = destino[nome] == null || (Array.isArray(destino[nome]) && (destino[nome] as unknown[]).length === 0)
      if (doPT == null || (Array.isArray(doPT) && doPT.length === 0)) continue
      const antes = ctx.pedidos.length
      if (vazio) {
        destino[nome] = semIds(structuredClone(doPT))
        percorrerValor(c, doPT, destino, ctx, chave, true)
        if (ctx.pedidos.length === antes) delete destino[nome]
      } else percorrerValor(c, doPT, destino, ctx, chave, true)
      if (ctx.pedidos.length > antes) marcar()
      continue
    }
    if (c.localized) continue // imagens, vídeos e ficheiros por língua: não se traduzem

    percorrerValor(c, doPT, destino, ctx, chave, forcar)
  }
}

/** Entra nos campos com outros campos lá dentro (separadores, linhas, grupos, listas, blocos). */
function percorrerValor(c: CampoTraducao, doPT: unknown, destino: Obj, ctx: Contexto, chave: string | null, forcar: boolean) {
  const nome = c.name
  if (c.type === 'tabs' && c.tabs) {
    // `doPT` é o objeto de cima (os separadores não têm nome); cada separador com nome tem o seu objeto.
    for (const t of c.tabs) {
      if (t.name) {
        const alvo = objeto(destino[t.name]) ?? {}
        destino[t.name] = alvo
        percorrer(t.fields as CampoTraducao[], objeto(objeto(doPT)?.[t.name]), alvo, ctx, chave ?? t.name, forcar)
      } else {
        percorrer(t.fields as CampoTraducao[], objeto(doPT), destino, ctx, chave, forcar)
      }
    }
    return
  }
  if (c.type === 'array' && c.fields && nome) {
    const linhas = Array.isArray(destino[nome]) ? (destino[nome] as unknown[]) : []
    const linhasPT = Array.isArray(doPT) ? doPT : []
    linhas.forEach((l, i) => {
      const linha = objeto(l)
      if (linha) percorrer(c.fields as CampoTraducao[], linhaCorrespondente(linhasPT, linha, i), linha, ctx, chave, forcar)
    })
    return
  }
  if (c.type === 'blocks' && c.blocks && nome) {
    const linhas = Array.isArray(destino[nome]) ? (destino[nome] as unknown[]) : []
    const linhasPT = Array.isArray(doPT) ? doPT : []
    linhas.forEach((l, i) => {
      const linha = objeto(l)
      const bloco = linha && c.blocks?.find((b) => b.slug === linha.blockType)
      if (linha && bloco) percorrer(bloco.fields as CampoTraducao[], linhaCorrespondente(linhasPT, linha, i), linha, ctx, chave, forcar)
    })
    return
  }
  if (c.fields) {
    if (c.type === 'group' && nome) {
      const alvo = objeto(destino[nome]) ?? {}
      destino[nome] = alvo
      percorrer(c.fields as CampoTraducao[], objeto(doPT), alvo, ctx, chave, forcar)
    } else {
      // linha ou caixa sem nome: os mesmos dados (o objeto de cima)
      percorrer(c.fields as CampoTraducao[], objeto(doPT), destino, ctx, chave, forcar)
    }
  }
}

/**
 * Junta os pedidos de tradução de uma ficha. `destino` é alterado no sítio
 * quando se aplicam as traduções; `tocados` diz que campos de topo mudam (só
 * esses vão na gravação).
 */
export function recolherTraducoes(campos: CampoInfo[], pt: unknown, destino: Obj, opcoes: { iguaisMantidos?: boolean } = {}): Recolha {
  const ctx: Contexto = { pedidos: [], tocados: new Set(), caracteres: 0, iguaisMantidos: Boolean(opcoes.iguaisMantidos) }
  percorrer(campos as CampoTraducao[], objeto(pt), destino, ctx, null, false)
  return ctx
}

export function aplicarTraducoes(pedidos: Pedido[], traduzidos: string[]) {
  if (traduzidos.length !== pedidos.length) throw new Error('O número de traduções não corresponde ao de textos.')
  pedidos.forEach((p, i) => p.aplicar(traduzidos[i]))
}

/** Só os campos de topo que mudaram, para a gravação não mexer no resto. */
export function dadosParaGravar(destino: Obj, tocados: Set<string>): Obj {
  const r: Obj = {}
  for (const k of tocados) r[k] = destino[k]
  return r
}

/* ---------- «Copiar do português» (globais) ---------- */

/** Há alguma coisa para copiar? Listas vazias e textos em branco não contam. */
function temValor(v: unknown): boolean {
  if (Array.isArray(v)) return v.length > 0
  return temConteudo(v)
}

/**
 * Copia do português para `destino` os campos traduzíveis vazios na língua
 * (textos, imagens, vídeos, ligações, listas inteiras por língua), como o
 * «Copiar do português» do Payload: o que já está preenchido na língua fica.
 * Devolve os campos de topo que mudaram (só esses vão na gravação).
 *
 * Serve globais e coleções. A função do Payload 3.90 falha nos globais e, nas
 * coleções, não copia para um texto vazio ('') nem para um campo que segue o PT.
 */
export function copiarDoPortugues(campos: CampoInfo[], pt: unknown, destino: Obj): Set<string> {
  const tocados = new Set<string>()
  copiar(campos as CampoTraducao[], objeto(pt), destino, tocados, null)
  return tocados
}

function copiar(campos: CampoTraducao[], pt: Obj | null, destino: Obj, tocados: Set<string>, topo: string | null) {
  for (const c of campos) {
    const nome = c.name
    const chave = topo ?? nome ?? null
    const doPT = nome ? pt?.[nome] : pt
    if (c.localized && nome) {
      // Campos que seguem sempre o português (ex.: Horário): copiam-se mesmo já preenchidos,
      // para «Traduzir automaticamente» os voltar a traduzir a partir do texto português atual.
      const seguePT = Boolean(c.admin?.custom?.[MARCA_TRADUZIR_IGUAIS]) && !igual(doPT, destino[nome])
      if (c.type !== 'ui' && temValor(doPT) && (!temValor(destino[nome]) || seguePT)) {
        destino[nome] = semIds(structuredClone(doPT))
        if (chave) tocados.add(chave)
      }
      continue
    }
    if (c.type === 'tabs' && c.tabs) {
      for (const t of c.tabs) {
        if (t.name) {
          const alvo = objeto(destino[t.name]) ?? {}
          destino[t.name] = alvo
          copiar(t.fields as CampoTraducao[], objeto(objeto(doPT)?.[t.name]), alvo, tocados, chave ?? t.name)
        } else copiar(t.fields as CampoTraducao[], objeto(doPT), destino, tocados, chave)
      }
    } else if ((c.type === 'array' || c.type === 'blocks') && nome) {
      const linhas = Array.isArray(destino[nome]) ? (destino[nome] as unknown[]) : []
      const linhasPT = Array.isArray(doPT) ? doPT : []
      linhas.forEach((l, i) => {
        const linha = objeto(l)
        if (!linha) return
        const fields = c.type === 'array' ? c.fields : c.blocks?.find((b) => b.slug === linha.blockType)?.fields
        if (fields) copiar(fields as CampoTraducao[], linhaCorrespondente(linhasPT, linha, i), linha, tocados, chave)
      })
    } else if (c.fields) {
      if (c.type === 'group' && nome) {
        const alvo = objeto(destino[nome]) ?? {}
        destino[nome] = alvo
        copiar(c.fields as CampoTraducao[], objeto(doPT), alvo, tocados, chave)
      } else copiar(c.fields as CampoTraducao[], objeto(doPT), destino, tocados, chave)
    }
  }
}
