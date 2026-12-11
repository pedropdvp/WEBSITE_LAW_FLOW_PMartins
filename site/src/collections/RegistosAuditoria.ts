import type { CollectionConfig } from 'payload'

import { nobody, socioOnly } from '@/access/roles'
import { AUDIT_SLUG } from '@/hooks/audit'

export const RegistosAuditoria: CollectionConfig = {
  slug: AUDIT_SLUG,
  labels: { singular: 'Registo de auditoria', plural: 'Registos de auditoria' },
  admin: {
    group: 'Administração',
    useAsTitle: 'evento',
    defaultColumns: ['createdAt', 'evento', 'utilizador', 'recurso', 'documento'],
    description: 'Quem alterou o quê e todas as tentativas de login. Só leitura.',
  },
  access: {
    read: socioOnly,
    create: nobody,
    update: nobody,
    delete: nobody,
  },
  timestamps: true,
  fields: [
    {
      name: 'evento',
      type: 'select',
      required: true,
      options: [
        { label: 'Criação', value: 'criacao' },
        { label: 'Alteração', value: 'alteracao' },
        { label: 'Rascunho', value: 'rascunho' },
        { label: 'Publicação', value: 'publicacao' },
        { label: 'Eliminação', value: 'eliminacao' },
        { label: 'Login', value: 'login' },
        { label: 'Login recusado', value: 'login_recusado' },
        { label: 'Logout', value: 'logout' },
        { label: 'Conta Microsoft associada', value: 'conta_associada' },
        { label: 'Conta criada no primeiro login com LawFlow', value: 'conta_criada_lawflow' },
        { label: 'Pedido do site enviado ao LawFlow', value: 'pedido_lawflow' },
        { label: 'Pedido do site não chegou ao LawFlow', value: 'pedido_lawflow_falhou' },
        { label: 'Sessões terminadas', value: 'sessoes_terminadas' },
        { label: 'Cópia de segurança (exportação)', value: 'exportacao' },
      ],
    },
    { name: 'utilizador', type: 'relationship', relationTo: 'users' },
    { name: 'recurso', type: 'text' },
    { name: 'documento', type: 'text' },
    { name: 'detalhe', type: 'textarea' },
    { name: 'ip', type: 'text', label: 'IP' },
  ],
}
