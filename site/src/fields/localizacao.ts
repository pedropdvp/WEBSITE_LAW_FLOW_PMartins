import type { CollectionAfterChangeHook, Condition, Field, GlobalAfterReadHook, Validate } from 'payload'
import { validations } from 'payload/shared'

import { MARCA_COPIAR, MARCA_TRADUZIR_IGUAIS } from '@/lib/estado-traducao'

/** Língua principal: o conteúdo de base, sempre completo. As outras recorrem a ela. */
export const LINGUA_PRINCIPAL = 'pt'

/** Línguas do conteúdo, pela ordem do seletor. O chinês está configurado mas desligado (Definições › Idiomas). */
export const LINGUAS = ['pt', 'en', 'fr', 'es', 'zh'] as const
export type Lingua = (typeof LINGUAS)[number]

type Campo = {
  name?: string
  type: string
  required?: boolean
  localized?: boolean
  validate?: Validate
  admin?: { condition?: Condition }
  fields?: Field[]
  tabs?: { fields: Field[] }[]
  blocks?: { fields: Field[] }[]
}

const vazio = (v: unknown) =>
  v === undefined || v === null || v === '' || (Array.isArray(v) && v.length === 0)

/** Mostra sempre o campo. Só existe para o Payload não criar NOT NULL na coluna (drizzle/schema/traverseFields). */
const sempre: Condition = () => true

/**
 * Campo traduzível obrigatório (ou com validação própria): as exigências valem
 * em português. Nas outras línguas o campo pode ficar vazio e o site mostra o
 * valor em PT (recurso do Payload, `fallback: true`); preenchido, é validado
 * como em PT.
 *
 * O campo continua `required: true` (tipos sem `null` no site, asterisco no
 * back-office), mas sem NOT NULL na tabela `_locales`: o Payload não o cria
 * em campos com `admin.condition`. Sem isto, a base de dados obrigaria a
 * traduzir a ficha inteira de uma vez.
 */
function soExigidoNoPT(campo: Campo): Campo {
  const proprio = campo.validate
  const padrao = (validations as unknown as Record<string, Validate | undefined>)[campo.type]
  const validate: Validate = (valor, opcoes) => {
    const noPT = (opcoes?.req?.locale ?? LINGUA_PRINCIPAL) === LINGUA_PRINCIPAL
    const exigido = Boolean(campo.required) && noPT
    if (!proprio) return padrao ? padrao(valor, { ...campo, ...opcoes, required: exigido }) : true
    if (!noPT && vazio(valor)) return true
    if (exigido && vazio(valor)) return opcoes.req.t('validation:required')
    return proprio(valor, { ...opcoes, required: exigido })
  }
  const admin = campo.required ? { ...campo.admin, condition: campo.admin?.condition ?? sempre } : campo.admin
  return { ...campo, validate, admin }
}

/** Aplica `soExigidoNoPT` aos campos traduzíveis obrigatórios ou com validação própria, a qualquer profundidade. */
export function obrigatoriosSoNoPT(campos: Field[]): Field[] {
  return campos.map((f) => {
    let c = f as unknown as Campo
    if (c.fields) c = { ...c, fields: obrigatoriosSoNoPT(c.fields) }
    if (c.tabs) c = { ...c, tabs: c.tabs.map((t) => ({ ...t, fields: obrigatoriosSoNoPT(t.fields) })) }
    if (c.blocks) c = { ...c, blocks: c.blocks.map((b) => ({ ...b, fields: obrigatoriosSoNoPT(b.fields) })) }
    if (c.localized && c.name && (c.required || c.validate)) c = soExigidoNoPT(c)
    return c as unknown as Field
  })
}

const temTraduziveis = (campos: Field[]): boolean =>
  campos.some((f) => {
    const c = f as unknown as Campo
    return (
      Boolean(c.localized) ||
      (c.fields ? temTraduziveis(c.fields) : false) ||
      (c.tabs ?? []).some((t) => temTraduziveis(t.fields)) ||
      (c.blocks ?? []).some((b) => temTraduziveis(b.fields))
    )
  })

/**
 * Estado da tradução e «Copiar do português» no topo das fichas com campos traduzíveis (só fora do PT).
 * O mesmo campo dá a coluna «Traduções» das listas (EN ✓ · FR 2/5 · ES 0/5).
 */
export function comEstadoTraducao(campos: Field[]): Field[] {
  if (!temTraduziveis(campos)) return campos
  const painel: Field = {
    name: 'estadoTraducao',
    label: 'Traduções',
    type: 'ui',
    admin: {
      components: {
        Field: '@/components/admin/EstadoTraducao#EstadoTraducao',
        Cell: '@/components/admin/TraducoesCell#TraducoesCell',
      },
    },
  }
  return [painel, ...campos]
}

/**
 * Campo por língua «com cópia do português» (pedidos de 26 e 27-11-2026): vazio numa
 * língua, o site mostra o do PT («Copiar do português» preenche-o); alterado, vale só
 * nessa língua. Não é texto para traduzir: não vai ao tradutor automático nem conta
 * como «por traduzir» (MARCA_COPIAR em lib/estado-traducao.ts).
 */
export function copiadoDoPT<F extends Field>(campo: F): F {
  const c = campo as unknown as { admin?: { custom?: Record<string, unknown> }; defaultValue?: unknown }
  const copia = { ...campo, localized: true, admin: { ...c.admin, custom: { ...c.admin?.custom, [MARCA_COPIAR]: true } } } as F
  if (c.defaultValue === undefined) return copia
  // Valor por omissão só em português. O back-office lê cada língua sem recurso ao PT: com o
  // valor por omissão, um «Alerta legislativo» aparecia (e ficava gravado) como «Artigo de
  // opinião» em FR. Vazio, segue o PT. Sem valor fixo, a coluna também não tem DEFAULT na base
  // de dados (as linhas das outras línguas ficam vazias, e não com o valor por omissão).
  const original = c.defaultValue
  const soNoPT = (args: { locale?: string }) =>
    args?.locale && args.locale !== LINGUA_PRINCIPAL ? undefined : typeof original === 'function' ? (original as (a: unknown) => unknown)(args) : original
  return { ...copia, defaultValue: soNoPT } as F
}

/** Campo cujo texto deve continuar a ser traduzido automaticamente se ainda for igual ao PT. */
export function traduzirIguais<F extends Field>(campo: F): F {
  const c = campo as unknown as { admin?: { custom?: Record<string, unknown> } }
  return { ...campo, admin: { ...c.admin, custom: { ...c.admin?.custom, [MARCA_TRADUZIR_IGUAIS]: true } } } as F
}

/**
 * Campos que seguem o português (marcados com `traduzirIguais`, ex.: Horário): quando o texto
 * português muda, as traduções antigas deixam de valer e ficam vazias nas outras línguas. O site
 * mostra então o português até nova tradução, e «Traduzir automaticamente» traduz o texto atual
 * (uma tradução antiga, diferente do português, contava como já traduzida).
 */
export function traducoesSeguemPT(slug: string, nomes: string[]): CollectionAfterChangeHook {
  return async ({ doc, previousDoc, req, context, operation }) => {
    if (operation !== 'update' || context?.seguePT || req.locale !== LINGUA_PRINCIPAL) return doc
    const mudados = nomes.filter((n) => (previousDoc as Record<string, unknown> | undefined)?.[n] !== (doc as Record<string, unknown>)[n])
    if (!mudados.length) return doc
    const data = Object.fromEntries(mudados.map((n) => [n, null]))
    // Com o req (a mesma transação: sem ele, a linha já bloqueada por esta gravação ficava à espera).
    // O Payload muda req.locale para a língua da gravação: repõe-se no fim.
    const original = req.locale
    try {
      for (const lingua of LINGUAS) {
        if (lingua === LINGUA_PRINCIPAL) continue
        await req.payload.update({
          collection: slug as 'escritorios',
          id: (doc as { id: number | string }).id,
          locale: lingua,
          data: data as never,
          req,
          overrideAccess: true,
          context: { seguePT: true, revisaoTraducao: true },
        })
      }
    } finally {
      req.locale = original
    }
    return doc
  }
}

/** `copiadoDoPT` em todos os campos com dados (dentro de linhas, caixas e separadores sem nome) que ainda não são por língua. */
export function todosCopiadosDoPT(campos: Field[]): Field[] {
  return campos.map((f) => {
    const c = f as unknown as Campo
    if (c.type === 'ui' || c.localized) return f
    if (!c.name && c.fields) return { ...f, fields: todosCopiadosDoPT(c.fields) } as Field
    if (!c.name && c.tabs) return { ...f, tabs: c.tabs.map((t) => ({ ...t, fields: todosCopiadosDoPT(t.fields) })) } as Field
    if (c.type === 'group' && c.fields && !c.name) return { ...f, fields: todosCopiadosDoPT(c.fields) } as Field
    return c.name ? copiadoDoPT(f) : f
  })
}

/** Nomes dos campos por língua (caixas e linhas sem nome incluídas) com valores que podem ser `false` ou 0. */
function falsosPorLingua(campos: Field[], nomes: string[] = []): string[] {
  for (const f of campos) {
    const c = f as unknown as Campo
    if (!c.name && c.fields) falsosPorLingua(c.fields, nomes)
    else if (c.name && c.localized && (c.type === 'checkbox' || c.type === 'number')) nomes.push(c.name)
  }
  return nomes
}

const usaPT = (f: unknown) => f === LINGUA_PRINCIPAL || (Array.isArray(f) && f.includes(LINGUA_PRINCIPAL))

/**
 * O Payload só recorre ao português com valores «verdadeiros»: um «Visível» desligado ou
 * um 0 em PT dava, nas outras línguas, o valor por omissão do campo. Este hook repõe o
 * valor do PT nesses campos quando a língua não tem o seu.
 */
export function recursoFalsosDoPT(slug: string, campos: Field[]): GlobalAfterReadHook {
  const nomes = falsosPorLingua(campos)
  return async ({ doc, req }) => {
    const lingua = req.locale
    if (!nomes.length || !lingua || lingua === 'all' || lingua === LINGUA_PRINCIPAL || !usaPT(req.fallbackLocale)) return doc
    // Sem o req: com ele, o Payload mudava req.locale para a leitura e o resto do pedido ia para 'all'.
    const todos = (await req.payload.findGlobal({ slug: slug as 'fundo', locale: 'all', depth: 0, overrideAccess: true }).catch(() => null)) as Record<string, Record<string, unknown> | undefined> | null
    if (!todos) return doc
    for (const n of nomes) {
      const v = todos[n]
      if (v && (v[lingua] === null || v[lingua] === undefined) && v[LINGUA_PRINCIPAL] !== null && v[LINGUA_PRINCIPAL] !== undefined) doc[n] = v[LINGUA_PRINCIPAL]
    }
    return doc
  }
}

/** Tira `localized` a todos os campos de dentro (listas, blocos, linhas, caixas e separadores). */
function semLocalizadoDentro(campos: Field[]): Field[] {
  return campos.map((f) => {
    const { localized: _l, ...resto } = f as unknown as Campo
    let c = resto as Campo
    if (c.fields) c = { ...c, fields: semLocalizadoDentro(c.fields) }
    if (c.tabs) c = { ...c, tabs: c.tabs.map((t) => ({ ...t, fields: semLocalizadoDentro(t.fields) })) }
    if (c.blocks) c = { ...c, blocks: c.blocks.map((b) => ({ ...b, fields: semLocalizadoDentro(b.fields) })) }
    return c as unknown as Field
  })
}

/**
 * Lista ou blocos inteiros por língua, com cópia do português (pedido de 27-11-2026):
 * cada língua tem as suas linhas (quais, quantas e por que ordem). Vazia numa língua, o
 * site mostra a do PT; «Copiar do português» copia-a inteira, para depois a alterar.
 *
 * Os campos de dentro deixam de ser traduzíveis um a um (o Payload tira-lhes o
 * `localized` dentro de uma lista por língua): ficam obrigatórios em todas as línguas.
 */
export function listaPorLingua<F extends Field>(campo: F): F {
  const c = campo as unknown as Campo
  const copia = { ...c, localized: true } as Campo
  if (c.fields) copia.fields = semLocalizadoDentro(c.fields)
  if (c.blocks) copia.blocks = c.blocks.map((b) => ({ ...b, fields: semLocalizadoDentro(b.fields) }))
  return copia as unknown as F
}

/** Campo de dentro de uma lista por língua que não é texto para traduzir (cores, ligações): nunca vai ao tradutor. */
export function naoTraduzir<F extends Field>(campo: F): F {
  const c = campo as unknown as { admin?: { custom?: Record<string, unknown> } }
  return { ...campo, admin: { ...c.admin, custom: { ...c.admin?.custom, [MARCA_COPIAR]: true } } } as F
}
