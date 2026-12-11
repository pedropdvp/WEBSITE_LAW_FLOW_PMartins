/**
 * Cifra de segredos guardados na base de dados (palavra-passe do SMTP), com
 * AES-256-GCM e uma chave derivada do PAYLOAD_SECRET. Quem lê a base de dados
 * (ou uma cópia de segurança) não vê a palavra-passe; quem tem o servidor, sim.
 * Se o PAYLOAD_SECRET mudar, o valor deixa de se ler e volta a ser preciso
 * escrevê-lo no back-office.
 */
import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto'

const PREFIXO = 'wsbenc1:'

const chave = (segredo: string) => createHash('sha256').update(`wsb-legal:segredos:${segredo}`).digest()

export const estaCifrado = (valor: unknown): valor is string => typeof valor === 'string' && valor.startsWith(PREFIXO)

export function cifrar(texto: string, segredo: string): string {
  if (!segredo) throw new Error('Sem PAYLOAD_SECRET não se pode cifrar.')
  const iv = randomBytes(12)
  const c = createCipheriv('aes-256-gcm', chave(segredo), iv)
  const dados = Buffer.concat([c.update(texto, 'utf8'), c.final()])
  return PREFIXO + Buffer.concat([iv, c.getAuthTag(), dados]).toString('base64')
}

/** O texto original, ou null se o valor não estiver cifrado com este segredo. */
export function decifrar(valor: string | null | undefined, segredo: string): string | null {
  if (!estaCifrado(valor) || !segredo) return null
  try {
    const b = Buffer.from(valor.slice(PREFIXO.length), 'base64')
    const d = createDecipheriv('aes-256-gcm', chave(segredo), b.subarray(0, 12))
    d.setAuthTag(b.subarray(12, 28))
    return Buffer.concat([d.update(b.subarray(28)), d.final()]).toString('utf8')
  } catch {
    return null
  }
}
