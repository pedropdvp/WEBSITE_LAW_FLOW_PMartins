import type { CollectionBeforeChangeHook, CollectionConfig, Endpoint } from 'payload'

import { adminOnly, isAdmin, staffOnly } from '@/access/roles'
import { linhasDoPeriodo, type OpcaoMensal, periodoDe, periodoValido, TAXA_IVA_NORMAL, totais } from '@/lib/faturacao'
import { MODULOS } from '@/lib/modulos'

/**
 * Faturação (pedido de 05-11-2026): as opções mensais contratadas pelo
 * cliente e a cobrança de cada mês. Só o Administrador cria e altera; quem
 * tiver a funcionalidade "Faturação" atribuída consulta.
 *
 * A fatura legal emite-se num programa certificado pela AT; o seu número
 * regista-se na cobrança.
 */
export const OpcoesMensais: CollectionConfig = {
  slug: 'opcoes-mensais',
  labels: { singular: 'Opção mensal', plural: 'Opções mensais' },
  admin: {
    group: 'Plataforma',
    useAsTitle: 'nome',
    defaultColumns: ['nome', 'precoMensal', 'estado', 'inicio', 'fim'],
    description: 'Opções contratadas pelo cliente, com o valor mensal. Servem para gerar as cobranças de cada mês.',
  },
  access: { read: staffOnly, create: adminOnly, update: adminOnly, delete: adminOnly },
  fields: [
    { name: 'nome', type: 'text', required: true, admin: { description: 'Como aparece na cobrança, ex.: «Agendamento online».' } },
    {
      name: 'modulo',
      label: 'Funcionalidade',
      type: 'select',
      options: [...MODULOS.map((m) => ({ label: m.rotulo, value: m.chave })), { label: 'Outra (alojamento, manutenção…)', value: 'outra' }],
    },
    {
      type: 'row',
      fields: [
        { name: 'precoMensal', label: 'Preço mensal (€, sem IVA)', type: 'number', required: true, min: 0 },
        { name: 'taxaIva', label: 'Taxa de IVA (%)', type: 'number', required: true, min: 0, max: 100, defaultValue: TAXA_IVA_NORMAL },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'inicio', label: 'Início', type: 'date', required: true, admin: { date: { pickerAppearance: 'dayOnly', displayFormat: 'dd/MM/yyyy' } } },
        { name: 'fim', label: 'Fim', type: 'date', admin: { date: { pickerAppearance: 'dayOnly', displayFormat: 'dd/MM/yyyy' }, description: 'Vazio: sem fim previsto.' } },
      ],
    },
    {
      name: 'estado',
      type: 'select',
      required: true,
      defaultValue: 'ativa',
      options: [
        { label: 'Ativa', value: 'ativa' },
        { label: 'Suspensa (não se cobra)', value: 'suspensa' },
        { label: 'Terminada', value: 'terminada' },
      ],
    },
    { name: 'notas', type: 'textarea' },
  ],
}

const calcularTotais: CollectionBeforeChangeHook = ({ data }) => {
  const t = totais((data.linhas ?? []) as { valor?: number; taxaIva?: number }[])
  return { ...data, ...t, titulo: `Cobrança ${data.periodo ?? ''}`.trim() }
}

/** "Gerar cobrança do mês": cria a cobrança com as opções contratadas nesse mês (só o Administrador). */
const gerar: Endpoint = {
  path: '/gerar',
  method: 'post',
  handler: async (req) => {
    if (!isAdmin(req.user)) return Response.json({ mensagem: 'Só o Administrador gera cobranças.' }, { status: 403 })
    const b = (await req.json?.().catch(() => null)) as { periodo?: string } | null
    const periodo = b?.periodo ?? periodoDe(new Date())
    if (!periodoValido(periodo)) return Response.json({ mensagem: 'Indique o mês no formato AAAA-MM.' }, { status: 400 })
    const existente = await req.payload.count({ collection: 'cobrancas', where: { periodo: { equals: periodo } }, overrideAccess: true, req })
    if (existente.totalDocs > 0) return Response.json({ mensagem: `Já existe a cobrança de ${periodo}.` }, { status: 409 })
    const { docs } = await req.payload.find({ collection: 'opcoes-mensais', pagination: false, depth: 0, overrideAccess: true, req })
    const linhas = linhasDoPeriodo(docs as unknown as OpcaoMensal[], periodo)
    if (linhas.length === 0) return Response.json({ mensagem: `Não há opções mensais a cobrar em ${periodo}.` }, { status: 400 })
    const doc = await req.payload.create({ collection: 'cobrancas', data: { periodo, linhas, estado: 'por-emitir' }, overrideAccess: true, req })
    const total = (doc.total ?? 0).toLocaleString('pt-PT', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    return Response.json({ mensagem: `Cobrança de ${periodo} criada: ${total} € com IVA.`, id: doc.id })
  },
}

export const Cobrancas: CollectionConfig = {
  slug: 'cobrancas',
  labels: { singular: 'Cobrança', plural: 'Cobranças' },
  admin: {
    group: 'Plataforma',
    useAsTitle: 'titulo',
    defaultColumns: ['titulo', 'total', 'estado', 'numeroFatura', 'dataPagamento'],
    description:
      'Uma cobrança por mês, com as opções mensais desse mês. A fatura emite-se no programa de faturação certificado; o número dela fica aqui.',
    // «Gerar cobrança» antes da pesquisa, que abre o retângulo «Registos».
    components: { Description: '@/components/admin/DescricaoCobrancas#DescricaoCobrancas' },
  },
  access: { read: staffOnly, create: adminOnly, update: adminOnly, delete: adminOnly },
  hooks: { beforeChange: [calcularTotais] },
  endpoints: [gerar],
  fields: [
    { name: 'titulo', label: 'Cobrança', type: 'text', admin: { hidden: true } },
    {
      name: 'periodo',
      label: 'Mês (AAAA-MM)',
      type: 'text',
      required: true,
      unique: true,
      validate: (v: unknown) => periodoValido(v) || 'Use o formato AAAA-MM, ex.: 2026-11.',
    },
    {
      name: 'linhas',
      type: 'array',
      labels: { singular: 'Linha', plural: 'Linhas' },
      fields: [
        { name: 'descricao', label: 'Descrição', type: 'text', required: true },
        {
          type: 'row',
          fields: [
            { name: 'valor', label: 'Valor (€, sem IVA)', type: 'number', required: true },
            { name: 'taxaIva', label: 'IVA (%)', type: 'number', required: true, defaultValue: TAXA_IVA_NORMAL },
          ],
        },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'subtotal', label: 'Subtotal (€)', type: 'number', admin: { readOnly: true } },
        { name: 'iva', label: 'IVA (€)', type: 'number', admin: { readOnly: true } },
        { name: 'total', label: 'Total (€)', type: 'number', admin: { readOnly: true } },
      ],
    },
    {
      name: 'estado',
      type: 'select',
      required: true,
      defaultValue: 'por-emitir',
      options: [
        { label: 'Por emitir', value: 'por-emitir' },
        { label: 'Fatura emitida', value: 'emitida' },
        { label: 'Paga', value: 'paga' },
        { label: 'Anulada', value: 'anulada' },
      ],
      admin: { position: 'sidebar' },
    },
    {
      name: 'numeroFatura',
      label: 'Número da fatura',
      type: 'text',
      admin: { position: 'sidebar', description: 'O número dado pelo programa de faturação certificado.' },
    },
    { name: 'dataEmissao', label: 'Data de emissão', type: 'date', admin: { position: 'sidebar', date: { pickerAppearance: 'dayOnly', displayFormat: 'dd/MM/yyyy' } } },
    { name: 'dataPagamento', label: 'Data de pagamento', type: 'date', admin: { position: 'sidebar', date: { pickerAppearance: 'dayOnly', displayFormat: 'dd/MM/yyyy' } } },
    { name: 'notas', type: 'textarea' },
  ],
}
