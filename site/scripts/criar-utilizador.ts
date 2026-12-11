/**
 * Cria ou atualiza um utilizador do back-office a partir da linha de comandos.
 * Os dados vêm de variáveis de ambiente, para que nenhuma palavra-passe fique
 * escrita em ficheiros do projeto.
 *
 * Uso (PowerShell):
 *   $env:NOVO_EMAIL='nome@dominio.pt'; $env:NOVO_NOME='Nome'; $env:NOVO_PERFIL='socio'
 *   $env:NOVO_PASSWORD='...'   # opcional; sem ela, a pessoa entra só com Google ou Microsoft
 *   NOVO_PERFIL='admin': Administrador da plataforma (acesso a tudo).
 *   pnpm criar-utilizador
 */
import config from '@payload-config'
import { getPayload } from 'payload'

const email = process.env.NOVO_EMAIL?.trim().toLowerCase()
const nome = process.env.NOVO_NOME?.trim() || email
const perfil = (process.env.NOVO_PERFIL?.trim() || 'advogado') as 'admin' | 'socio' | 'advogado' | 'assistente'
const password = process.env.NOVO_PASSWORD

if (!email || !email.includes('@')) throw new Error('NOVO_EMAIL em falta.')
if (!['admin', 'socio', 'advogado', 'assistente'].includes(perfil)) throw new Error('NOVO_PERFIL inválido.')
if (password !== undefined && password.length < 12) throw new Error('A palavra-passe tem de ter 12 ou mais caracteres.')

const payload = await getPayload({ config })

const org = (
  await payload.find({ collection: 'organizacoes', where: { tipo: { equals: 'escritorio' } }, limit: 1, overrideAccess: true })
).docs[0]
if (!org) throw new Error('Organização do escritório em falta: corra primeiro pnpm seed.')

const data = { nome: nome!, email, perfil, tipo: 'interno' as const, organizacao: org.id, ativo: true, ...(password ? { password } : {}) }
const existing = (await payload.find({ collection: 'users', where: { email: { equals: email } }, limit: 1, overrideAccess: true })).docs[0]

const user = existing
  ? await payload.update({ collection: 'users', id: existing.id, data, overrideAccess: true })
  : await payload.create({ collection: 'users', data, overrideAccess: true })

payload.logger.info(`[utilizador] ${existing ? 'atualizado' : 'criado'}: ${user.email} (perfil ${user.perfil}, id ${user.id})`)
process.exit(0)
