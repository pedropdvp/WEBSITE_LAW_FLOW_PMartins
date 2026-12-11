import { CATALOGO_BOTOES } from './botoes-catalogo'
import { HEX } from './contrast'

/* Definições › Botões no site (pedido de 28-11-2026). Tudo começa em «Por defeito», que é o design
 * atual: só o que for escolhido gera CSS, por isso publicar sem mudar nada deixa o site igual. */

type Cantos = { superiorEsquerdo?: number | null; superiorDireito?: number | null; inferiorDireito?: number | null; inferiorEsquerdo?: number | null }
type Forma = { forma?: string | null; cantos?: Cantos | null; espessuraBorda?: string | null; efeito?: string | null }
type Cores = { corFundo?: string | null; corTexto?: string | null; corBorda?: string | null }
export type ConfigBotoes = {
  todos?: Forma | null
  principais?: Cores | null
  secundarios?: Cores | null
  especificos?: (Forma & Cores & { botao?: string | null })[] | null
  personalizados?: BotaoPersonalizado[] | null
}

/** Botão criado pelo escritório (Definições › Botões › Adicionar um botão), escolhido nas chamadas para ação. */
export type BotaoPersonalizado = Forma &
  Cores & { id?: string | null; nome?: string | null; texto?: string | null; link?: string | null; estilo?: string | null }

/** O data-botao de um botão criado pelo escritório (o id da linha, só letras e algarismos). */
export function idBotaoPersonalizado(id: string | null | undefined): string | null {
  return id && /^[a-z0-9]+$/i.test(id) ? `p-${id}` : null
}

/** Alguma escolha que não seja «Por defeito» (para a coluna Estado do back-office). */
export function temAlteracoes(b: (Forma & Cores) | null | undefined): boolean {
  if (!b) return false
  const escolhido = (v: string | null | undefined) => Boolean(v && v !== 'padrao')
  return escolhido(b.forma) || escolhido(b.espessuraBorda) || escolhido(b.efeito) || regrasCores(b).length > 0
}

const IDS = new Set(CATALOGO_BOTOES.map((b) => b.id))
const px = (v: unknown, max: number) => {
  const n = Number(v)
  return Number.isFinite(n) ? Math.min(max, Math.max(0, Math.round(n))) : 4
}

function regrasForma(f: Forma | null | undefined): string[] {
  const out: string[] = []
  if (!f) return out
  if (f.forma === 'retangulo') out.push('border-radius:0')
  if (f.forma === 'arredondado') {
    const c = f.cantos ?? {}
    out.push(`border-radius:${px(c.superiorEsquerdo, 48)}px ${px(c.superiorDireito, 48)}px ${px(c.inferiorDireito, 48)}px ${px(c.inferiorEsquerdo, 48)}px`)
  }
  if (f.espessuraBorda && f.espessuraBorda !== 'padrao') out.push(`border-width:${px(f.espessuraBorda, 12)}px`, 'border-style:solid')
  return out
}

function regrasCores(c: Cores | null | undefined): string[] {
  const out: string[] = []
  if (c?.corFundo && HEX.test(c.corFundo)) out.push(`background:${c.corFundo}`)
  if (c?.corTexto && HEX.test(c.corTexto)) out.push(`color:${c.corTexto}`)
  if (c?.corBorda && HEX.test(c.corBorda)) out.push(`border-color:${c.corBorda}`)
  return out
}

/** Efeito ao pressionar (rato, toque, ou Enter/Espaço no teclado). */
function regraEfeito(sel: string, efeito: string | null | undefined): string {
  if (efeito === 'escurecer') return `${sel}:active{filter:brightness(.85);transform:none}`
  if (efeito === 'encolher') return `${sel}:active{transform:scale(.96);filter:none}`
  if (efeito === 'afundar') return `${sel}:active{transform:translateY(1px);filter:none}`
  if (efeito === 'nenhum') return `${sel}:active{transform:none;filter:none}`
  return ''
}

/** Bloco CSS; com cor de fundo própria, o hover deixa de usar a cor do Tema e escurece um pouco a escolhida. */
function bloco(sel: string, regras: string[], comFundo: boolean): string {
  if (!regras.length) return ''
  const imp = regras.map((r) => `${r}!important`).join(';')
  return `${sel}{${imp}}` + (comFundo ? `${sel}:hover{filter:brightness(.94)}` : '')
}

/** CSS do site; `escopo` (ex.: '.wsb-previa ') limita-o a uma zona, para a pré-visualização do back-office. */
export function botoesCSS(config: ConfigBotoes | null | undefined, escopo = ''): string {
  if (!config) return ''
  let css = ''
  const btn = `${escopo}.btn`
  // Transição suave também do efeito (o design atual só anima a cor de fundo).
  const todos = config.todos
  if (todos?.efeito && todos.efeito !== 'padrao') css += `${btn}{transition:background-color .16s ease,transform .08s ease,filter .08s ease}`
  css += bloco(btn, regrasForma(todos), false) + regraEfeito(btn, todos?.efeito)
  css += bloco(`${btn}.btn-primary`, regrasCores(config.principais), Boolean(config.principais?.corFundo && HEX.test(config.principais.corFundo)))
  css += bloco(`${btn}.btn-secondary`, regrasCores(config.secundarios), Boolean(config.secundarios?.corFundo && HEX.test(config.secundarios.corFundo)))
  const umBotao = (dataBotao: string, e: Forma & Cores) => {
    const sel = `${btn}[data-botao="${dataBotao}"]`
    const temFundo = Boolean(e.corFundo && HEX.test(e.corFundo))
    css += bloco(sel, [...regrasForma(e), ...regrasCores(e)], temFundo)
    if (e.efeito && e.efeito !== 'padrao') css += `${sel}{transition:background-color .16s ease,transform .08s ease,filter .08s ease}` + regraEfeito(sel, e.efeito)
  }
  for (const e of config.especificos ?? []) if (e.botao && IDS.has(e.botao)) umBotao(e.botao, e)
  for (const p of config.personalizados ?? []) {
    const id = idBotaoPersonalizado(p.id)
    if (id) umBotao(id, p)
  }
  return css
}
