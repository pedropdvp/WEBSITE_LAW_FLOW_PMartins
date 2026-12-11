import type { CollectionConfig } from 'payload'

import { socioOnly } from '@/access/roles'

/**
 * Organizações cujas contas Microsoft podem entrar.
 *
 * Hoje existe só o próprio escritório (tipo "escritório"). Quando houver
 * clientes ou parceiros com acesso, cada um ganha aqui uma entrada com o seu
 * inquilino Entra e os seus domínios, e os respetivos utilizadores ficam com
 * tipo "externo" (sem acesso ao back-office editorial).
 */
export const Organizacoes: CollectionConfig = {
  slug: 'organizacoes',
  labels: { singular: 'Organização', plural: 'Organizações' },
  admin: {
    group: 'Administração',
    useAsTitle: 'nome',
    defaultColumns: ['nome', 'tipo', 'ativo', 'permitirLogin'],
  },
  access: {
    read: socioOnly,
    create: socioOnly,
    update: socioOnly,
    delete: socioOnly,
  },
  fields: [
    { name: 'nome', type: 'text', required: true },
    {
      name: 'tipo',
      type: 'select',
      required: true,
      defaultValue: 'escritorio',
      options: [
        { label: 'Escritório (colaboradores)', value: 'escritorio' },
        { label: 'Cliente', value: 'cliente' },
        { label: 'Parceiro', value: 'parceiro' },
      ],
    },
    {
      name: 'entraTenantId',
      label: 'ID do inquilino Microsoft Entra',
      type: 'text',
      unique: true,
      index: true,
      admin: { description: 'Directory (tenant) ID, no portal Microsoft Entra > Visão geral.' },
    },
    {
      name: 'dominiosPermitidos',
      label: 'Domínios de email permitidos',
      type: 'array',
      admin: { description: 'Ex.: escritorio-exemplo.pt. Sem domínios, só entram os convidados indicados abaixo.' },
      fields: [{ name: 'dominio', type: 'text', required: true }],
    },
    {
      name: 'emailsConvidados',
      label: 'Convidados autorizados',
      type: 'array',
      admin: {
        description:
          'Emails de fora dos domínios acima (ex.: Gmail) que o administrador convidou para o Microsoft 365 do escritório. A pessoa também tem de estar registada em Utilizadores.',
      },
      fields: [
        {
          name: 'email',
          type: 'email',
          required: true,
          hooks: { beforeValidate: [({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value)] },
        },
      ],
    },
    { name: 'ativo', type: 'checkbox', defaultValue: true },
    {
      name: 'permitirLogin',
      label: 'Permitir login',
      type: 'checkbox',
      defaultValue: false,
      admin: { description: 'Interruptor geral de acesso para esta organização.' },
    },
  ],
}
