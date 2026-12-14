import { APIError, ValidationError, type Access, type CollectionBeforeChangeHook, type CollectionBeforeLoginHook, type CollectionBeforeOperationHook, type CollectionConfig, type FieldAccess, type PayloadRequest, type Where } from 'payload'

import { podeUsarModulo } from '@/access/modulos'
import { adminField, isAdmin, isSocio, isStaff, userFrom } from '@/access/roles'
import { entraNoBackoffice, MODULOS } from '@/lib/modulos'
import { sessionStrategy } from '@/auth/strategy'
import { env } from '@/lib/env'
import { writeAudit } from '@/hooks/audit'

/**
 * Impede que o escritório fique sem nenhum sócio ativo (por engano ou por
 * alteração do próprio perfil) e trata o pedido de terminar sessões.
 */
async function outrosAtivos(req: PayloadRequest, perfis: string[], id: number | string): Promise<number> {
  const { totalDocs } = await req.payload.count({
    collection: 'users',
    where: { and: [{ perfil: { in: perfis } }, { ativo: { not_equals: false } }, { id: { not_equals: id } }] },
    overrideAccess: true,
    req,
  })
  return totalDocs
}

const guardUsers: CollectionBeforeChangeHook = async ({ data, originalDoc, req, operation }) => {
  // Só o Administrador da plataforma cria Administradores (e o seed, sem utilizador).
  if (req.user && data.perfil === 'admin' && originalDoc?.perfil !== 'admin' && !isAdmin(req.user)) {
    throw new APIError('Só o Administrador da plataforma atribui o perfil de Administrador.', 403)
  }
  if (operation === 'update' && originalDoc?.ativo !== false) {
    const perfilFinal = data.perfil ?? originalDoc?.perfil
    const ativoFinal = (data.ativo ?? originalDoc?.ativo) !== false
    // Nunca fica sem Administrador ativo, que é quem dá os acessos.
    if (originalDoc?.perfil === 'admin' && !(perfilFinal === 'admin' && ativoFinal)) {
      if ((await outrosAtivos(req, ['admin'], originalDoc.id)) === 0) {
        throw new APIError('Tem de existir pelo menos um Administrador da plataforma ativo.', 400)
      }
    }
    // Com sócios, fica sempre pelo menos um sócio (ou o Administrador) ativo.
    if (originalDoc?.perfil === 'socio' && !(['socio', 'admin'].includes(perfilFinal) && ativoFinal)) {
      if ((await outrosAtivos(req, ['socio', 'admin'], originalDoc.id)) === 0) throw new APIError('Tem de existir pelo menos um sócio ativo.', 400)
    }
  }

  // Desativar uma conta ou terminar sessões invalida de imediato os cookies emitidos.
  const deactivating = operation === 'update' && originalDoc?.ativo !== false && data.ativo === false
  if (data.terminarSessoes || deactivating) {
    data.sessionVersion = (originalDoc?.sessionVersion ?? 0) + 1
    // As sessões por palavra-passe do Payload não olham para sessionVersion: apagam-se aqui.
    data.sessions = []
    if (operation === 'update') {
      await writeAudit(
        req.payload,
        {
          evento: 'sessoes_terminadas',
          utilizador: userFrom(req)?.id ?? null,
          recurso: 'users',
          documento: String(originalDoc.id),
          detalhe: deactivating ? 'Conta desativada' : 'Pedido do sócio',
        },
        req,
      )
    }
  }
  delete data.terminarSessoes
  return data
}

/** A mesma regra do «pnpm criar-utilizador». */
export const PALAVRA_PASSE_MINIMO = 12

/**
 * Ao criar, alterar e recuperar (nesta, os outros ganchos já não veem a palavra-passe).
 * No login não se aplica: as contas existentes continuam a entrar.
 */
const palavraPasseForte: CollectionBeforeOperationHook = ({ args, operation }) => {
  if (operation !== 'create' && operation !== 'update' && operation !== 'resetPassword') return args
  const nova = (args as { data?: { password?: unknown } }).data?.password
  if (typeof nova === 'string' && nova && nova.length < PALAVRA_PASSE_MINIMO) {
    throw new ValidationError({ collection: 'users', errors: [{ path: 'password', message: `A palavra-passe tem de ter ${PALAVRA_PASSE_MINIMO} ou mais caracteres.` }] })
  }
  return args
}

/** Uma conta desativada não abre sessão. */
const soContasAtivas: CollectionBeforeLoginHook = ({ user }) => {
  if (user.ativo === false) throw new APIError('Esta conta está desativada. Contacte o sócio.', 403)
  return user
}

/** Gere utilizadores: o Administrador, ou um Sócio com a funcionalidade "Utilizadores" atribuída. */
async function gereUtilizadores(req: PayloadRequest): Promise<boolean> {
  return isAdmin(req.user) || (isSocio(req.user) && (await podeUsarModulo(req, 'utilizadores')))
}
const gereField: FieldAccess = ({ req }) => gereUtilizadores(req)
/** As contas de Administrador ficam fora da vista e do alcance de quem não é Administrador. */
const semAdmins: Where = { perfil: { not_equals: 'admin' } }
const gereContas: Access = async ({ req }) => (isAdmin(req.user) ? true : (await gereUtilizadores(req)) ? semAdmins : false)

export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'Utilizador', plural: 'Utilizadores' },
  admin: {
    group: 'Administração',
    useAsTitle: 'nome',
    defaultColumns: ['nome', 'email', 'perfil', 'tipo', 'ativo', 'ultimoLogin'],
    description:
      'Só entra quem estiver registado aqui. O login faz-se com a conta Google (Gmail) da pessoa, com o mesmo email registado aqui. O acesso ao back-office e a cada funcionalidade é dado pelo Administrador da plataforma, em Acessos.',
  },
  auth: {
    // Produção: só Google ou Microsoft. Os campos de email e palavra-passe existem sempre,
    // para o esquema da base de dados não mudar entre ambientes.
    disableLocalStrategy: env.allowLocalLogin ? undefined : { enableFields: true, optionalPassword: true },
    strategies: [sessionStrategy],
    tokenExpiration: env.sessionMaxAgeHours * 3600,
    maxLoginAttempts: 5,
    lockTime: 15 * 60 * 1000,
    cookies: { secure: env.isProduction, sameSite: 'Lax' },
  },
  access: {
    // Painel só para o Administrador e para os colaboradores internos e ativos a
    // quem ele deu acesso; utilizadores externos (futuro portal) nunca veem o
    // back-office editorial. Por defeito ninguém do cliente entra.
    admin: ({ req }) => entraNoBackoffice(req.user as Parameters<typeof entraNoBackoffice>[0]),
    // Colegas internos veem-se entre si (para partilhar documentos); os campos
    // sensíveis (identidade Microsoft, sessões) têm leitura reservada a quem gere.
    read: async ({ req }): Promise<boolean | Where> => {
      if (isAdmin(req.user)) return true
      if (await gereUtilizadores(req)) return semAdmins
      const user = userFrom(req)
      if (!user) return false
      if (isStaff(req.user)) return { or: [{ id: { equals: user.id } }, { and: [{ tipo: { equals: 'interno' } }, semAdmins] }] }
      return { id: { equals: user.id } }
    },
    create: async ({ req }) => gereUtilizadores(req),
    update: async (args) => {
      const gere = await gereContas(args)
      if (gere) return gere
      const user = userFrom(args.req)
      return user ? { id: { equals: user.id } } : false
    },
    delete: gereContas,
    unlock: gereContas,
  },
  hooks: {
    beforeOperation: [palavraPasseForte],
    beforeChange: [guardUsers],
    beforeLogin: [soContasAtivas],
  },
  fields: [
    { name: 'nome', type: 'text', required: true },
    {
      name: 'email',
      type: 'email',
      required: true,
      unique: true,
      access: { update: gereField },
      admin: { description: 'O email da conta Google (Gmail) da pessoa. Serve para associar a conta no primeiro login com Google.' },
    },
    {
      name: 'perfil',
      type: 'select',
      required: true,
      defaultValue: 'advogado',
      access: { create: gereField, update: gereField },
      // Administrador da plataforma (Pharus): só o próprio Administrador vê e atribui esta opção.
      filterOptions: ({ options, req, data }) =>
        isAdmin(req.user) || data?.perfil === 'admin' ? options : options.filter((o) => (typeof o === 'string' ? o : o.value) !== 'admin'),
      options: [
        { label: 'Administrador da plataforma', value: 'admin' },
        { label: 'Sócio', value: 'socio' },
        { label: 'Advogado', value: 'advogado' },
        { label: 'Assistente', value: 'assistente' },
      ],
    },
    {
      name: 'tipo',
      type: 'select',
      required: true,
      defaultValue: 'interno',
      access: { create: gereField, update: gereField },
      options: [
        { label: 'Interno (colaborador)', value: 'interno' },
        { label: 'Externo (cliente ou parceiro, fase futura)', value: 'externo' },
      ],
    },
    {
      name: 'organizacao',
      label: 'Organização',
      type: 'relationship',
      relationTo: 'organizacoes',
      required: true,
      access: { create: gereField, update: gereField },
    },
    {
      name: 'advogado',
      label: 'Perfil público de advogado',
      type: 'relationship',
      relationTo: 'advogados',
      access: { create: gereField, update: gereField },
      admin: {
        condition: (data) => data?.perfil === 'advogado' || data?.perfil === 'socio',
        description: 'Liga a conta ao perfil público, para o próprio o poder editar.',
      },
    },
    {
      type: 'collapsible',
      label: 'Acessos (definidos pelo Administrador da plataforma)',
      admin: {
        description:
          'Por defeito a pessoa não entra no back-office. O Administrador dá o acesso e escolhe as funcionalidades, uma a uma; cada uma tem também de estar ligada em Plataforma > Plano e funcionalidades.',
      },
      fields: [
        {
          name: 'acessoBackoffice',
          label: 'Acesso ao back-office',
          type: 'checkbox',
          defaultValue: false,
          access: { create: adminField, update: adminField },
        },
        {
          name: 'modulos',
          label: 'Menus e funcionalidades a que tem acesso',
          type: 'select',
          hasMany: true,
          options: MODULOS.map((m) => ({ label: m.rotulo, value: m.chave })),
          access: { create: adminField, update: adminField },
          admin: { condition: (data) => data?.acessoBackoffice === true },
        },
        {
          name: 'semLimiteMenus',
          label: 'Pode passar o limite de entradas do menu do topo do plano',
          type: 'checkbox',
          defaultValue: false,
          access: { create: adminField, update: adminField },
          admin: {
            condition: (data) => data?.acessoBackoffice === true,
            description: 'Por exemplo, para um Sócio ter mais de 10 entradas no menu do topo.',
          },
        },
      ],
    },
    {
      name: 'ativo',
      type: 'checkbox',
      defaultValue: true,
      access: { create: gereField, update: gereField },
      admin: { position: 'sidebar', description: 'Desativar corta o acesso de imediato.' },
    },
    {
      name: 'terminarSessoes',
      label: 'Terminar todas as sessões deste utilizador',
      type: 'checkbox',
      virtual: true,
      access: { create: gereField, update: gereField, read: gereField },
      admin: { position: 'sidebar' },
    },
    {
      name: 'ultimoLogin',
      label: 'Último login',
      type: 'date',
      access: { create: () => false, update: () => false },
      admin: { position: 'sidebar', readOnly: true, date: { pickerAppearance: 'dayAndTime' } },
    },
    {
      type: 'collapsible',
      label: 'Identidade Google (preenchida no primeiro login)',
      admin: { initCollapsed: true, position: 'sidebar' },
      fields: [
        {
          name: 'googleSub',
          label: 'ID da conta Google',
          type: 'text',
          index: true,
          access: { create: () => false, update: () => false, read: gereField },
          admin: { readOnly: true },
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'Identidade Microsoft (preenchida no primeiro login)',
      admin: { initCollapsed: true, position: 'sidebar' },
      fields: [
        {
          name: 'entraOid',
          label: 'Object ID',
          type: 'text',
          index: true,
          access: { create: () => false, update: () => false, read: gereField },
          admin: { readOnly: true },
        },
        {
          name: 'entraTid',
          label: 'Tenant ID',
          type: 'text',
          access: { create: () => false, update: () => false, read: gereField },
          admin: { readOnly: true },
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'Identidade LawFlow (preenchida no primeiro login)',
      admin: { initCollapsed: true, position: 'sidebar' },
      fields: [
        {
          name: 'lawflowSub',
          label: 'ID da conta LawFlow',
          type: 'text',
          unique: true,
          index: true,
          access: { create: () => false, update: () => false, read: gereField },
          admin: {
            readOnly: true,
            description: 'A conta liga-se só por este identificador, nunca pelo email. O perfil vem do LexVision em cada login.',
          },
        },
      ],
    },
    {
      name: 'sessionVersion',
      type: 'number',
      defaultValue: 0,
      // O valor é incrementado pelo hook guardUsers; a permissão de escrita tem de
      // ser a do sócio, senão o Payload descartaria o incremento.
      access: { create: () => false, update: gereField, read: gereField },
      admin: { hidden: true },
    },
  ],
}
