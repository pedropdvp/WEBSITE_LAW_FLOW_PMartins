/**
 * Os tokens do LawFlow de uma sessão do back-office (Entrar com LawFlow, plano CRM/ERP
 * fase 3) ficam num cookie HttpOnly **cifrado** (JWE, dir + A256GCM), com uma chave
 * própria derivada do PAYLOAD_SECRET: o navegador guarda-o mas não o consegue ler nem
 * alterar. Só o servidor do site o usa, para perguntar ao LexVision pelo perfil e para
 * terminar as sessões em «Sair».
 */
import { createHash } from 'node:crypto'

import { EncryptJWT, jwtDecrypt } from 'jose'

import { env } from '@/lib/env'

import { lawflowKey, readCookie } from './session'

export const LAWFLOW_COOKIE = 'wsb_lawflow'

export type LawflowCookie = { accessToken: string; refreshToken: string; sub: string }

export async function sealLawflowCookie(data: LawflowCookie, secret?: string): Promise<string> {
  return new EncryptJWT({ at: data.accessToken, rt: data.refreshToken })
    .setProtectedHeader({ alg: 'dir', enc: 'A256GCM' })
    .setSubject(data.sub)
    .setIssuedAt()
    .setExpirationTime(`${env.sessionMaxAgeHours}h`)
    .encrypt(await lawflowKey(secret))
}

export async function openLawflowCookie(value: string, secret?: string): Promise<LawflowCookie | null> {
  try {
    const { payload } = await jwtDecrypt(value, await lawflowKey(secret), { keyManagementAlgorithms: ['dir'], contentEncryptionAlgorithms: ['A256GCM'] })
    const { at, rt, sub } = payload as Record<string, unknown>
    if (typeof at !== 'string' || typeof rt !== 'string' || typeof sub !== 'string') return null
    return { accessToken: at, refreshToken: rt, sub }
  } catch {
    return null
  }
}

export async function readLawflowCookie(headers: Headers): Promise<LawflowCookie | null> {
  const raw = readCookie(headers, LAWFLOW_COOKIE)
  return raw ? openLawflowCookie(raw) : null
}

/** Chave da sessão para a verificação de 60 em 60 segundos: nunca o token em claro. */
export function lawflowSessionKey(tokens: LawflowCookie): string {
  return createHash('sha256').update(tokens.refreshToken).digest('hex')
}
