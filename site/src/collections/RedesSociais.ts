import type { CollectionConfig, PayloadRequest } from 'payload'

import { socioOnly, visibleOrStaff } from '@/access/roles'
import { soImagens, visivelField } from '@/fields/common'
import { copiadoDoPT } from '@/fields/localizacao'

/** Redes com ícone próprio no rodapé; "Personalizada" usa um logotipo carregado. */
export const REDES_SOCIAIS = [
  { label: 'LinkedIn', value: 'linkedin' },
  { label: 'Facebook', value: 'facebook' },
  { label: 'Instagram', value: 'instagram' },
  { label: 'TikTok', value: 'tiktok' },
  { label: 'YouTube', value: 'youtube' },
  { label: 'X (Twitter)', value: 'x' },
  { label: 'Personalizada (com logotipo próprio)', value: 'personalizada' },
] as const

/** Medidas do ícone das redes sociais no rodapé (as do LinkedIn). */
export const ICONE_REDE = { mostrado: 20, minimo: 40, recomendado: 64 } as const

/** Endereço completo https:// da página da rede social. */
function enderecoRede(v: unknown): true | string {
  return typeof v === 'string' && /^https:\/\/\S+$/.test(v.trim()) ? true : 'Use o endereço completo da página, a começar por https://.'
}

/** Logotipo de uma rede personalizada: obrigatório, imagem quadrada, pelo menos 40 × 40 px. */
async function validarIcone(value: unknown, { data, req }: { data: unknown; req: PayloadRequest }): Promise<true | string> {
  if ((data as { rede?: string } | undefined)?.rede !== 'personalizada') return true
  if (!value) return 'Carregue o logotipo da rede social.'
  const id = typeof value === 'object' ? (value as { id?: number | string }).id : (value as number | string)
  const m = id == null ? null : await req.payload.findByID({ collection: 'media', id, depth: 0, overrideAccess: true, req }).catch(() => null)
  if (!m?.mimeType?.startsWith('image/')) return 'O logotipo tem de ser uma imagem PNG ou WebP.'
  if (m.width && m.height) {
    if (Math.abs(m.width - m.height) > Math.max(m.width, m.height) * 0.1) return `O logotipo tem de ser quadrado (este tem ${m.width} × ${m.height} px).`
    if (m.width < ICONE_REDE.minimo) return `O logotipo tem de ter pelo menos ${ICONE_REDE.minimo} × ${ICONE_REDE.minimo} px (este tem ${m.width} × ${m.height} px).`
  }
  return true
}

/**
 * Redes Sociais (Definições): os botões do rodapé do site, lado a lado e pela
 * ordem de apresentação (o LinkedIn primeiro; as novas a seguir). Cada uma
 * tem "Visível", pode ser editada ou apagada.
 */
export const RedesSociais: CollectionConfig = {
  slug: 'redes-sociais',
  labels: { singular: 'Rede social', plural: 'Redes Sociais' },
  admin: {
    group: 'Definições',
    useAsTitle: 'nome',
    defaultColumns: ['nome', 'visivel', 'rede', 'endereco', 'ordem'],
    description:
      'Os botões das redes sociais no rodapé do site, lado a lado, pela ordem de apresentação (menor primeiro). Para acrescentar uma rede, use "Criar Novo"; com ordem maior que a do LinkedIn fica à direita dele.',
    // «Visível no site» do bloco das redes, em primeiro lugar (pedido de 10-11-2026).
    components: { Description: '@/components/admin/TopoLista#TopoRedes' },
  },
  defaultSort: 'ordem',
  versions: { maxPerDoc: 30 },
  access: { read: visibleOrStaff, create: socioOnly, update: socioOnly, delete: socioOnly },
  fields: [
    visivelField,
    {
      name: 'ordem',
      label: 'Ordem de apresentação',
      type: 'number',
      defaultValue: 100,
      admin: { position: 'sidebar', description: 'Menor primeiro. O LinkedIn tem 10; as novas ficam à direita dele.' },
    },
    { name: 'nome', label: 'Texto do botão', type: 'text', required: true, localized: true, admin: { description: 'Por exemplo: LinkedIn, Facebook, TikTok.' } },
    // Por língua, com cópia do português (pedido de 27-11-2026): endereço e logotipo da rede.
    copiadoDoPT({
      name: 'endereco',
      label: 'Endereço da página',
      type: 'text',
      required: true,
      validate: enderecoRede,
      admin: { description: 'Endereço https:// da página do escritório na rede social. Abre num novo separador.' },
    }),
    {
      type: 'row',
      fields: [
        {
          name: 'rede',
          label: 'Rede social',
          type: 'select',
          options: [...REDES_SOCIAIS],
          admin: {
            width: '50%',
            description: 'Escolhe o ícone. Vazio: reconhece-se pelo endereço (linkedin.com, facebook.com, tiktok.com...).',
          },
        },
        copiadoDoPT({
          name: 'icone',
          label: 'Logotipo da rede',
          type: 'upload',
          relationTo: 'media',
          filterOptions: soImagens,
          validate: validarIcone,
          admin: {
            width: '50%',
            condition: (data) => data?.rede === 'personalizada',
            description: `Mesmas medidas do ícone do LinkedIn: aparece a ${ICONE_REDE.mostrado} × ${ICONE_REDE.mostrado} px. Carregue um ficheiro quadrado, PNG ou WebP com fundo transparente (SVG não é aceite, por segurança), de pelo menos ${ICONE_REDE.minimo} × ${ICONE_REDE.minimo} px (recomendado ${ICONE_REDE.recomendado} × ${ICONE_REDE.recomendado} px), de preferência numa só cor.`,
          },
        }),
      ],
    },
  ],
}
