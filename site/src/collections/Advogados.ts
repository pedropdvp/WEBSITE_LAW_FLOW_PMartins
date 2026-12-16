import type { CollectionConfig } from 'payload'

import { advogadoIdOf, hasPerfil, isStaff, publishedOrStaff, socioOnly } from '@/access/roles'
import { onlySocioPublishes } from '@/access/workflow'
import { avisoRascunho, fundoDaPagina, ordemField, seoField, slugField, soImagens, visivelField } from '@/fields/common'
import { copiadoDoPT } from '@/fields/localizacao'

/**
 * Perfis públicos dos advogados.
 * Sócio: todos. Assistente: todos, em rascunho. Advogado: só o próprio, em rascunho.
 */
export const Advogados: CollectionConfig = {
  slug: 'advogados',
  labels: { singular: 'Advogado', plural: 'Equipa' },
  admin: {
    group: 'Menus',
    useAsTitle: 'nome',
    defaultColumns: ['nome', 'visivel', 'cargo', 'escritorios', 'estadoTraducao', '_status'],
    // Menu do site e título/introdução da página /equipa.
    components: { Description: '@/components/admin/TopoLista#TopoEquipa' },
  },
  versions: { drafts: true, maxPerDoc: 50 },
  access: {
    read: publishedOrStaff,
    readVersions: ({ req }) => isStaff(req.user),
    create: ({ req }) => hasPerfil(req.user, 'socio', 'assistente'),
    update: ({ req }) => {
      if (hasPerfil(req.user, 'socio', 'assistente')) return true
      if (hasPerfil(req.user, 'advogado')) {
        const own = advogadoIdOf(req.user)
        return own ? { id: { equals: own } } : false
      }
      return false
    },
    delete: socioOnly,
  },
  hooks: {
    beforeOperation: [onlySocioPublishes],
    // Gravados os «Escritórios», o campo antigo deixa de contar.
    beforeChange: [({ data }) => ('escritorios' in data ? { ...data, escritorio: null } : data)],
  },
  fields: [
    avisoRascunho,
    visivelField,
    // Por língua, com cópia do português (pedido de 27-11-2026): nome, endereço, cédula, fotografia, línguas e LinkedIn.
    copiadoDoPT({ name: 'nome', type: 'text', required: true }),
    slugField('nome', { traduzivel: true }),
    ordemField,
    {
      type: 'row',
      fields: [
        { name: 'cargo', type: 'text', localized: true },
        copiadoDoPT({ name: 'cedula', label: 'N.º de cédula profissional', type: 'text' }),
      ],
    },
    {
      name: 'escritorios',
      label: 'Escritórios',
      type: 'relationship',
      relationTo: 'escritorios',
      hasMany: true,
      admin: { description: 'Um ou mais, por exemplo Lisboa e Porto. Os escritórios criam-se em Definições > Escritórios.' },
      hooks: {
        // Perfis gravados antes de haver vários escritórios: mostra o escritório que tinham.
        afterRead: [({ value, siblingData }) => (Array.isArray(value) && value.length ? value : siblingData?.escritorio ? [siblingData.escritorio] : value)],
      },
    },
    // Campo antigo (um só escritório). Fica escondido, para não apagar dados; esvazia-se ao guardar o perfil.
    { name: 'escritorio', label: 'Escritório (antigo)', type: 'relationship', relationTo: 'escritorios', admin: { hidden: true } },
    copiadoDoPT({
      name: 'fotografia',
      type: 'upload',
      relationTo: 'media', filterOptions: soImagens,
      admin: { description: 'Retrato 4:5, mesmo fundo e enquadramento para toda a equipa.' },
    }),
    copiadoDoPT({
      name: 'linguas',
      label: 'Línguas de trabalho',
      type: 'select',
      hasMany: true,
      options: [
        { label: 'Português', value: 'pt' },
        { label: 'Inglês', value: 'en' },
        { label: 'Francês', value: 'fr' },
        { label: 'Espanhol', value: 'es' },
        { label: 'Chinês', value: 'zh' },
      ],
    }),
    { name: 'areas', label: 'Áreas de prática', type: 'relationship', relationTo: 'areas', hasMany: true },
    { name: 'biografia', label: 'Percurso académico e profissional', type: 'richText', localized: true },
    copiadoDoPT({ name: 'linkedin', label: 'LinkedIn', type: 'text' }),
    // Fundo da página do advogado (pedido de 16-12-2026): cor ou fotografia, com transparência.
    fundoDaPagina(),
    seoField,
  ],
}
