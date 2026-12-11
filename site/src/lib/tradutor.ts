/**
 * Tradutor automático (só no servidor): DeepL API Free, gratuita até 500 000
 * caracteres por mês, servidores na UE. Recebe textos em XML simples (as marcas
 * <x0>…</x0> guardam o negrito, as ligações e o resto da formatação) e devolve-os
 * pela mesma ordem.
 *
 * Só se envia conteúdo público do site (nunca dados de clientes ou de marcações).
 */
import { env } from './env'

export type LinguaDestino = 'en' | 'fr' | 'es'

export type Tradutor = {
  nome: string
  traduzir: (textos: string[], destino: LinguaDestino) => Promise<string[]>
}

export type Uso = { usados: number; limite: number } | null

// Inglês britânico (público europeu). Francês e espanhol com tratamento formal (vous / usted).
const DESTINO_DEEPL: Record<LinguaDestino, string> = { en: 'EN-GB', fr: 'FR', es: 'ES' }
const FORMAL = new Set<LinguaDestino>(['fr', 'es'])
// Limites da DeepL: 50 textos e 128 KiB por pedido.
const MAX_TEXTOS = 50
const MAX_BYTES = 100_000

/** Chaves gratuitas terminam em ":fx" e usam outro endereço. */
const baseDeepL = (chave: string) => (chave.endsWith(':fx') ? 'https://api-free.deepl.com' : 'https://api.deepl.com')

export class ErroTradutor extends Error {
  constructor(
    mensagem: string,
    readonly estado = 502,
  ) {
    super(mensagem)
  }
}

function lotes(textos: string[]): string[][] {
  const res: string[][] = []
  let atual: string[] = []
  let bytes = 0
  for (const t of textos) {
    const b = Buffer.byteLength(t, 'utf8')
    if (atual.length && (atual.length >= MAX_TEXTOS || bytes + b > MAX_BYTES)) {
      res.push(atual)
      atual = []
      bytes = 0
    }
    atual.push(t)
    bytes += b
  }
  if (atual.length) res.push(atual)
  return res
}

function deepl(chave: string): Tradutor {
  const base = baseDeepL(chave)
  return {
    nome: 'DeepL',
    async traduzir(textos, destino) {
      const saida: string[] = []
      for (const lote of lotes(textos)) {
        const r = await fetch(`${base}/v2/translate`, {
          method: 'POST',
          headers: { Authorization: `DeepL-Auth-Key ${chave}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text: lote,
            source_lang: 'PT',
            target_lang: DESTINO_DEEPL[destino],
            tag_handling: 'xml',
            preserve_formatting: true,
            ...(FORMAL.has(destino) ? { formality: 'prefer_more' } : {}),
          }),
        })
        if (r.status === 456) throw new ErroTradutor('Atingiu o limite gratuito da DeepL deste mês (500 000 caracteres).', 429)
        if (r.status === 403) throw new ErroTradutor('A chave da DeepL não é válida (DEEPL_API_KEY).', 502)
        if (r.status === 429) throw new ErroTradutor('A DeepL recebeu demasiados pedidos seguidos. Tente daqui a um minuto.', 429)
        if (!r.ok) throw new ErroTradutor(`A DeepL não respondeu como esperado (erro ${r.status}).`)
        const j = (await r.json()) as { translations?: { text: string }[] }
        if (!j.translations || j.translations.length !== lote.length) throw new ErroTradutor('A DeepL devolveu uma resposta incompleta.')
        saida.push(...j.translations.map((t) => t.text))
      }
      return saida
    },
  }
}

/** Só em desenvolvimento: «[EN] texto», sem chamar ninguém. Mantém as marcas. */
const simulado: Tradutor = {
  nome: 'Tradutor simulado',
  async traduzir(textos, destino) {
    const prefixo = `[${destino.toUpperCase()}] `
    return textos.map((t) => t.replace(/>([^<]+)</g, (_m, s: string) => `>${prefixo}${s}<`).replace(/^([^<]+)/, (s) => prefixo + s))
  },
}

/** O tradutor configurado, ou null (botões desligados no back-office). */
export function tradutorAtivo(): Tradutor | null {
  if (env.tradutor.simulado) return simulado
  if (env.tradutor.deeplKey) return deepl(env.tradutor.deeplKey)
  return null
}

/** Caracteres usados e limite do mês (só DeepL). */
export async function usoDoTradutor(): Promise<Uso> {
  const chave = env.tradutor.deeplKey
  if (!chave || env.tradutor.simulado) return null
  const r = await fetch(`${baseDeepL(chave)}/v2/usage`, { headers: { Authorization: `DeepL-Auth-Key ${chave}` } }).catch(() => null)
  if (!r?.ok) return null
  const j = (await r.json()) as { character_count?: number; character_limit?: number }
  return typeof j.character_count === 'number' && typeof j.character_limit === 'number' ? { usados: j.character_count, limite: j.character_limit } : null
}
