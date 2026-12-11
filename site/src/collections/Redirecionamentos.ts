import type { CollectionConfig } from 'payload'

import { socioOnly } from '@/access/roles'

/** Tabela de URLs antigos para novos (301), para a migração do WordPress. */
export const Redirecionamentos: CollectionConfig = {
  slug: 'redirecionamentos',
  labels: { singular: 'Redirecionamento', plural: 'Redirecionamentos' },
  admin: { group: 'Definições', useAsTitle: 'de', defaultColumns: ['de', 'para', 'tipo'] },
  access: { read: () => true, create: socioOnly, update: socioOnly, delete: socioOnly },
  fields: [
    {
      name: 'de',
      label: 'URL antigo',
      type: 'text',
      required: true,
      unique: true,
      validate: (v: unknown) =>
        typeof v === 'string' && v.startsWith('/') ? true : 'Comece por "/", ex.: /pt/areas-de-pratica/',
    },
    {
      name: 'para',
      label: 'URL novo',
      type: 'text',
      required: true,
      validate: (v: unknown) =>
        typeof v === 'string' && v.startsWith('/') && !v.startsWith('//')
          ? true
          : 'Só endereços internos, ex.: /areas-de-pratica/direito-civil',
    },
    {
      name: 'tipo',
      type: 'select',
      defaultValue: '301',
      options: [
        { label: '301 (permanente)', value: '301' },
        { label: '302 (temporário)', value: '302' },
      ],
    },
  ],
}
