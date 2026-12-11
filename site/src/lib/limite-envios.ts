import { headers } from 'next/headers'

/**
 * Limite simples por endereço IP para os formulários públicos do site: até
 * `maximo` envios em `janelaMs`. Fica na memória de cada servidor (um travão
 * contra abusos, não uma garantia).
 */
export function criarLimite(maximo: number, janelaMs: number) {
  const envios = new Map<string, number[]>()
  return function excedeu(ip: string, agora = Date.now()): boolean {
    const recentes = (envios.get(ip) ?? []).filter((t) => agora - t < janelaMs)
    if (recentes.length >= maximo) {
      envios.set(ip, recentes)
      return true
    }
    envios.set(ip, [...recentes, agora])
    return false
  }
}

/** O endereço IP de quem envia (atrás do proxy do alojamento). */
export async function ipDoPedido(): Promise<string> {
  const h = await headers()
  return h.get('x-forwarded-for')?.split(',')[0]?.trim() || h.get('x-real-ip') || 'desconhecido'
}
