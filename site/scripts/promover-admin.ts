/**
 * Passa uma conta existente a Administrador da plataforma (perfil "admin",
 * com acesso ao back-office). Só altera esses dois campos.
 *
 * Serve para o primeiro Administrador de cada cliente: depois dele, os
 * Administradores atribuem-se no back-office (Utilizadores > Perfil).
 *
 * Uso: ADMIN_EMAIL='nome@dominio.pt' pnpm exec cross-env NODE_ENV=production tsx --env-file=<ficheiro .env> --tsconfig tsconfig.json scripts/promover-admin.ts
 */
import { getPayload } from 'payload'

import config from '../src/payload.config'

const email = process.env.ADMIN_EMAIL?.trim().toLowerCase()
if (!email || !email.includes('@')) throw new Error('ADMIN_EMAIL em falta.')

const payload = await getPayload({ config })
const u = (await payload.find({ collection: 'users', where: { email: { equals: email } }, limit: 1, overrideAccess: true })).docs[0]
if (!u) throw new Error(`Não existe nenhuma conta com o email ${email}.`)

const doc = await payload.update({ collection: 'users', id: u.id, data: { perfil: 'admin', acessoBackoffice: true }, overrideAccess: true })
console.log(`${doc.email}: perfil ${u.perfil} → ${doc.perfil}, acesso ao back-office: ${doc.acessoBackoffice ? 'sim' : 'não'}, ativo: ${doc.ativo !== false ? 'sim' : 'não'}`)
process.exit(0)
