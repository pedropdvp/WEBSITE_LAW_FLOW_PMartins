import type { Access, CollectionBeforeChangeHook, CollectionConfig, Where } from 'payload'

import { isSocio, isStaff, socioField, userFrom } from '@/access/roles'

/**
 * Documentos privados. O sócio vê todos; cada outro utilizador vê só os seus e
 * os que foram partilhados consigo. O filtro é aplicado pela base de dados em
 * cada consulta e também no download do ficheiro, não apenas na lista do painel.
 *
 * Prepara a fase 2 (portal de clientes): um utilizador externo terá exatamente
 * as mesmas regras.
 */
const ownOrShared: Access = ({ req }) => {
  if (isSocio(req.user)) return true
  const user = userFrom(req)
  if (!user) return false
  const where: Where = {
    or: [{ proprietario: { equals: user.id } }, { partilhadoCom: { contains: user.id } }],
  }
  return where
}

const ownOnly: Access = ({ req }) => {
  if (isSocio(req.user)) return true
  const user = userFrom(req)
  return user ? { proprietario: { equals: user.id } } : false
}

/** Quem cria fica proprietário; só o sócio pode atribuir a outra pessoa. */
const definirProprietario: CollectionBeforeChangeHook = ({ data, req, operation }) => {
  const user = userFrom(req)
  if (operation === 'create' && user && (!isSocio(req.user) || !data.proprietario)) {
    data.proprietario = user.id
  }
  return data
}

export const Documentos: CollectionConfig = {
  slug: 'documentos',
  labels: { singular: 'Documento', plural: 'Documentos' },
  admin: {
    group: 'Área reservada',
    useAsTitle: 'titulo',
    defaultColumns: ['titulo', 'proprietario', 'updatedAt'],
    description: 'Ficheiros privados. Cada pessoa vê apenas os seus e os partilhados consigo.',
  },
  access: {
    read: ownOrShared,
    create: ({ req }) => isStaff(req.user),
    update: ownOnly,
    delete: ownOnly,
  },
  upload: {
    // Fora da pasta pública; só é servido através da API, com verificação de acesso.
    staticDir: 'private-uploads/documentos',
    mimeTypes: [
      'application/pdf',
      'image/png',
      'image/jpeg',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    ],
  },
  hooks: { beforeChange: [definirProprietario] },
  fields: [
    { name: 'titulo', label: 'Título', type: 'text', required: true },
    {
      name: 'proprietario',
      label: 'Proprietário',
      type: 'relationship',
      relationTo: 'users',
      access: { update: socioField },
      admin: { position: 'sidebar' },
    },
    {
      name: 'partilhadoCom',
      label: 'Partilhado com',
      type: 'relationship',
      relationTo: 'users',
      hasMany: true,
    },
    { name: 'notas', type: 'textarea' },
  ],
}
