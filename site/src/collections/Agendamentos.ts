import type { Access, CollectionBeforeChangeHook, CollectionConfig, Endpoint, FilterOptions, PayloadRequest, Where } from 'payload'

import { semModulo } from '@/access/modulos'
import { isSocio, isStaff, socioOnly, staffOnly, userFrom } from '@/access/roles'
import { writeAudit } from '@/hooks/audit'
import { agendamentosParaCSV, EM_NOME_DE, MODALIDADES, MODALIDADES_ANTIGAS, ESTADOS_AGENDAMENTO, ORIGENS, PERIODOS, diaLisboaParaUTC } from '@/lib/agendamentos'

/**
 * Sócio: todos os agendamentos do escritório. Advogado e Assistente: só os
 * seus (o responsável é a própria conta). Regra aplicada no servidor, em
 * cada pedido: vale para o painel, para a API e para a cópia de segurança.
 */
const soOsSeus: Access = ({ req }): boolean | Where => {
  if (isSocio(req.user)) return true
  const u = userFrom(req)
  if (!u || !isStaff(req.user)) return false
  return { responsavel: { equals: u.id } }
}

/**
 * Quem não é Sócio marca sempre em seu nome e não muda o responsável. Se o
 * Sócio não indicar o responsável, fica a conta ligada ao advogado escolhido.
 */
const responsavel: CollectionBeforeChangeHook = async ({ data, originalDoc, operation, req }) => {
  const u = userFrom(req)
  if (u && !isSocio(req.user)) {
    data.responsavel = operation === 'create' ? u.id : (originalDoc?.responsavel ?? u.id)
    return data
  }
  const advogado = data.advogado ?? originalDoc?.advogado
  if (!data.responsavel && !originalDoc?.responsavel && advogado) {
    const id = typeof advogado === 'object' ? advogado.id : advogado
    const { docs } = await req.payload.find({
      collection: 'users',
      // Só uma conta de Sócio ou Advogado ativa fica responsável (a mesma regra da lista «Responsável»).
      where: { and: [{ advogado: { equals: id } }, { perfil: { in: ['socio', 'advogado'] } }, { ativo: { not_equals: false } }] },
      depth: 0,
      limit: 1,
      overrideAccess: true,
      req,
    })
    if (docs[0]) data.responsavel = docs[0].id
  }
  return data
}

const idDe = (v: unknown) => (v && typeof v === 'object' ? (v as { id: number | string }).id : (v as number | string | null | undefined))
/** O valor já gravado neste agendamento (não o que chega no pedido). */
async function valorGravado(req: PayloadRequest, id: number | string | undefined, campo: 'advogado' | 'responsavel') {
  if (id == null) return null
  const doc = await req.payload.findByID({ collection: 'agendamentos', id, depth: 0, overrideAccess: true, disableErrors: true, req })
  return idDe(doc?.[campo]) ?? null
}
/** A regra, mais os valores aceites à parte (o já gravado, por exemplo); sem eles, só a regra. */
const ouAinda = (regra: Where, extras: (number | string | null | undefined)[]): Where => {
  const ids = extras.filter((x): x is number | string => x != null)
  return ids.length ? { or: [regra, { id: { in: ids } }] } : regra
}

/**
 * Responsável (conta): só Sócios e Advogados ativos; nem Assistentes, nem o
 * Administrador da plataforma. Ficam aceites o responsável já gravado
 * (agendamentos antigos) e a própria conta de quem não é Sócio, porque quem
 * marca fica sempre responsável pelo que marca.
 */
const soContasDeSocioOuAdvogado: FilterOptions = async ({ id, req }) =>
  ouAinda({ and: [{ perfil: { in: ['socio', 'advogado'] } }, { ativo: { not_equals: false } }] }, [
    await valorGravado(req, id, 'responsavel'),
    req.user && !isSocio(req.user) ? req.user.id : null,
  ])

/** Advogado: os perfis da Equipa, menos os ligados à conta de um Assistente ou do Administrador da plataforma. */
const soAdvogadosDeSocioOuAdvogado: FilterOptions = async ({ id, req }) => {
  const { docs } = await req.payload.find({
    collection: 'users',
    where: { and: [{ perfil: { in: ['assistente', 'admin'] } }, { advogado: { exists: true } }] },
    select: { advogado: true },
    depth: 0,
    limit: 500,
    pagination: false,
    overrideAccess: true,
    req,
  })
  const excluidos = docs.map((u) => idDe(u.advogado)).filter((id): id is number | string => id != null)
  return ouAinda(excluidos.length ? { id: { not_in: excluidos } } : { id: { exists: true } }, [await valorGravado(req, id, 'advogado')])
}

const telefone = (v: unknown): true | string =>
  !v || (typeof v === 'string' && /^\+\d{8,15}$/.test(v.replace(/[\s-]/g, ''))) ? true : 'Escreva o telefone com indicativo, por exemplo +351 912 345 678.'
const nif = (v: unknown): true | string => (!v || (typeof v === 'string' && /^\d{9}$/.test(v)) ? true : 'O NIF tem 9 dígitos.')
const DATA = /^\d{4}-\d{2}-\d{2}$/

/**
 * Cópia de segurança (só o Sócio): os agendamentos já passados, de uma data
 * inicial a uma data final (dias em hora de Lisboa), em CSV (Excel) ou JSON.
 * Fica registada na auditoria.
 */
const copia: Endpoint = {
  path: '/copia',
  method: 'get',
  handler: async (req) => {
    if (!isSocio(req.user)) return Response.json({ mensagem: 'Só o Sócio faz cópias de segurança.' }, { status: 403 })
    const bloqueio = await semModulo(req, 'agendamento')
    if (bloqueio) return bloqueio
    const url = new URL(req.url ?? '', 'http://localhost')
    const de = url.searchParams.get('de') ?? ''
    const ate = url.searchParams.get('ate') ?? ''
    const formato = url.searchParams.get('formato') === 'json' ? 'json' : 'csv'
    if (!DATA.test(de) || !DATA.test(ate) || de > ate) {
      return Response.json({ mensagem: 'Indique a data inicial e a data final (a inicial antes da final).' }, { status: 400 })
    }
    const fim = new Date(Math.min(diaLisboaParaUTC(ate, true).getTime(), Date.now()))
    const { docs } = await req.payload.find({
      collection: 'agendamentos',
      where: { and: [{ inicio: { greater_than_equal: diaLisboaParaUTC(de).toISOString() } }, { inicio: { less_than: fim.toISOString() } }] },
      sort: 'inicio',
      depth: 1,
      limit: 50_000,
      pagination: false,
      overrideAccess: false,
      user: req.user,
      req,
    })
    await writeAudit(
      req.payload,
      { evento: 'exportacao', utilizador: req.user!.id as number, recurso: 'agendamentos', detalhe: `Cópia ${formato.toUpperCase()} de ${de} a ${ate}: ${docs.length} agendamentos passados` },
      req,
    )
    const nome = `agendamentos-${de}-a-${ate}.${formato}`
    const corpo = formato === 'json' ? JSON.stringify({ geradoEm: new Date().toISOString(), de, ate, agendamentos: docs }, null, 2) : agendamentosParaCSV(docs as unknown as Record<string, unknown>[])
    return new Response(corpo, {
      headers: {
        'Content-Type': formato === 'json' ? 'application/json; charset=utf-8' : 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="${nome}"`,
        'Cache-Control': 'no-store',
      },
    })
  },
}

/**
 * Menus > Agendamentos: as consultas marcadas (pelo site, quando o
 * agendamento online estiver ligado, ou à mão pelo escritório). Dados pessoais
 * (RGPD): só os vê quem tem a marcação a seu cargo e o Sócio.
 */
export const Agendamentos: CollectionConfig = {
  slug: 'agendamentos',
  labels: { singular: 'Agendamento', plural: 'Agendamentos' },
  admin: {
    group: 'Menus',
    useAsTitle: 'nome',
    defaultColumns: ['inicio', 'nome', 'estado', 'area', 'emNomeDe', 'modalidade', 'escritorio', 'advogado', 'responsavel'],
    listSearchableFields: ['nome', 'email', 'telefone', 'contraparte', 'empresa'],
    components: {
      Description: '@/components/admin/BarraAgendamentos#TextoPaginaAgendamento',
      // Filtros dentro do retângulo «Registos», depois da pesquisa (pedido de 11-11-2026).
      beforeListTable: ['@/components/admin/BarraAgendamentos#FiltrosNaLista'],
    },
  },
  defaultSort: '-inicio',
  access: { read: soOsSeus, create: staffOnly, update: soOsSeus, delete: socioOnly },
  hooks: { beforeChange: [responsavel] },
  endpoints: [copia],
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'inicio',
          label: 'Data e hora',
          type: 'date',
          index: true,
          // Um pré-agendamento ainda não tem data: marca-se depois de falar com o cliente.
          validate: (v: unknown, { siblingData }: { siblingData: Record<string, unknown> }) =>
            v || siblingData?.estado === 'pre-agendamento' ? true : 'Indique a data e a hora (só um pré-agendamento fica sem data).',
          admin: {
            width: '40%',
            date: { pickerAppearance: 'dayAndTime', displayFormat: 'dd/MM/yyyy HH:mm', timeIntervals: 15 },
            description: 'Vazio num pré-agendamento do site: combine a data com o cliente e mude o estado para Marcado.',
          },
        },
        { name: 'duracao', label: 'Duração (minutos)', type: 'number', defaultValue: 60, min: 15, max: 480, admin: { width: '20%' } },
        { name: 'estado', type: 'select', required: true, defaultValue: 'marcado', index: true, options: [...ESTADOS_AGENDAMENTO], admin: { width: '40%' } },
      ],
    },
    {
      type: 'collapsible',
      label: 'Respostas ao Assistente e preferências do cliente',
      admin: { description: 'O que o cliente respondeu no site antes de pedir a consulta.' },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'area', label: 'O assunto envolve (área de prática)', type: 'relationship', relationTo: 'areas', admin: { width: '40%' } },
            { name: 'emNomeDe', label: 'Fala em nome de', type: 'select', options: [...EM_NOME_DE], admin: { width: '25%' } },
            {
              name: 'empresa',
              label: 'Empresa',
              type: 'text',
              maxLength: 200,
              admin: { width: '35%', condition: (_, s) => s?.emNomeDe === 'empresa' },
            },
          ],
        },
        {
          type: 'row',
          fields: [
            {
              name: 'modalidade',
              label: 'Prefere ser atendido (modalidade)',
              type: 'select',
              required: true,
              defaultValue: 'presencial',
              options: [...MODALIDADES],
              // As modalidades antigas (um escritório fixo) só aparecem nos agendamentos que já as têm.
              filterOptions: ({ options, siblingData }) =>
                options.filter((o) => {
                  const v = typeof o === 'string' ? o : o.value
                  return !MODALIDADES_ANTIGAS.includes(v) || siblingData?.modalidade === v
                }),
              admin: { width: '30%' },
            },
            {
              name: 'escritorio',
              label: 'Escritório',
              type: 'relationship',
              relationTo: 'escritorios',
              validate: (v: unknown, { siblingData }: { siblingData: Record<string, unknown> }) =>
                v || siblingData?.modalidade !== 'presencial' ? true : 'Indique o escritório da consulta presencial.',
              admin: { width: '25%', condition: (_, s) => s?.modalidade === 'presencial' },
            },
            {
              name: 'dataPreferida',
              label: 'Data preferida',
              type: 'date',
              admin: { width: '25%', date: { pickerAppearance: 'dayOnly', displayFormat: 'dd/MM/yyyy' } },
            },
            { name: 'periodoPreferido', label: 'Período preferido', type: 'select', options: [...PERIODOS], admin: { width: '20%' } },
          ],
        },
      ],
    },
    { name: 'origem', type: 'select', defaultValue: 'site', options: [...ORIGENS] },
    {
      type: 'row',
      fields: [
        {
          name: 'advogado',
          type: 'relationship',
          relationTo: 'advogados',
          filterOptions: soAdvogadosDeSocioOuAdvogado,
          admin: { width: '50%', placeholder: 'Selecione um advogado', description: 'Vazio: primeiro advogado disponível.' },
        },
        {
          name: 'responsavel',
          label: 'Responsável (conta)',
          type: 'relationship',
          relationTo: 'users',
          index: true,
          filterOptions: soContasDeSocioOuAdvogado,
          admin: {
            width: '50%',
            placeholder: 'Selecione um responsável de conta',
            description: 'A conta que tem o agendamento a seu cargo e o vê no back-office. Advogados e Assistentes ficam sempre como responsáveis dos que marcam.',
          },
        },
      ],
    },
    { name: 'assunto', label: 'Tema (descrição breve do cliente)', type: 'textarea', maxLength: 2000 },
    { name: 'contraparte', label: 'Contraparte (para verificar conflitos de interesses)', type: 'text' },
    {
      type: 'collapsible',
      label: 'Dados do cliente',
      fields: [
        { name: 'nome', label: 'Nome completo', type: 'text', required: true },
        {
          type: 'row',
          fields: [
            { name: 'email', type: 'email', admin: { width: '40%' } },
            { name: 'telefone', type: 'text', validate: telefone, admin: { width: '35%' } },
            { name: 'nif', label: 'NIF (opcional)', type: 'text', validate: nif, admin: { width: '25%' } },
          ],
        },
        {
          name: 'consentimentoRGPD',
          label: 'O cliente deu consentimento para o tratamento dos dados (RGPD)',
          type: 'checkbox',
          defaultValue: false,
        },
      ],
    },
    { name: 'notas', label: 'Notas internas', type: 'textarea', admin: { description: 'Só no back-office; nunca seguem para o cliente.' } },
  ],
}
