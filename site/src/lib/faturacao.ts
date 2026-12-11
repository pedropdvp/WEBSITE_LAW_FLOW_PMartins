/**
 * Faturação das opções mensais (Plataforma > Opções mensais e Cobranças).
 *
 * Em Portugal as faturas têm de ser emitidas por um programa certificado pela
 * AT. Aqui registam-se as opções contratadas e o que se cobra em cada mês; a
 * fatura emite-se no programa certificado e o seu número fica na cobrança.
 */

export type OpcaoMensal = {
  nome: string
  precoMensal: number
  taxaIva?: number | null
  inicio: string
  fim?: string | null
  estado?: 'ativa' | 'suspensa' | 'terminada' | null
}

export type LinhaCobranca = { descricao: string; valor: number; taxaIva: number }

export const TAXA_IVA_NORMAL = 23

export const periodoValido = (p: unknown): p is string => typeof p === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(p)

export function periodoDe(data: Date): string {
  return `${data.getUTCFullYear()}-${String(data.getUTCMonth() + 1).padStart(2, '0')}`
}

/** Primeiro e último instante do mês (UTC). */
export function limitesDoPeriodo(periodo: string): { inicio: number; fim: number } {
  const [a, m] = periodo.split('-').map(Number)
  return { inicio: Date.UTC(a, m - 1, 1), fim: Date.UTC(a, m, 1) - 1 }
}

const centimos = (v: number) => Math.round(v * 100) / 100

/**
 * Linhas a cobrar num mês: as opções não suspensas que estiveram contratadas
 * em algum dia desse mês. O mês cobra-se inteiro (sem proporcional).
 */
export function linhasDoPeriodo(opcoes: readonly OpcaoMensal[], periodo: string): LinhaCobranca[] {
  const { inicio, fim } = limitesDoPeriodo(periodo)
  return opcoes
    .filter((o) => o.estado !== 'suspensa')
    .filter((o) => {
      const ini = Date.parse(o.inicio)
      const fimOpcao = o.fim ? Date.parse(o.fim) : Number.POSITIVE_INFINITY
      return Number.isFinite(ini) && ini <= fim && fimOpcao >= inicio
    })
    .map((o) => ({ descricao: `${o.nome} (${periodo})`, valor: centimos(o.precoMensal), taxaIva: o.taxaIva ?? TAXA_IVA_NORMAL }))
}

export function totais(linhas: readonly { valor?: number | null; taxaIva?: number | null }[]): { subtotal: number; iva: number; total: number } {
  const subtotal = centimos(linhas.reduce((s, l) => s + (l.valor ?? 0), 0))
  const iva = centimos(linhas.reduce((s, l) => s + centimos(((l.valor ?? 0) * (l.taxaIva ?? TAXA_IVA_NORMAL)) / 100), 0))
  return { subtotal, iva, total: centimos(subtotal + iva) }
}
