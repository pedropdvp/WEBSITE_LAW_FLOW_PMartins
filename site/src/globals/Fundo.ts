import { APIError, type Field, type GlobalBeforeChangeHook, type GlobalConfig, type PayloadRequest } from 'payload'

import { anyone, socioOnly } from '@/access/roles'
import { caixa, CAMPO_COR, CAMPO_PERCENTAGEM, enderecoVideo, mimeDe, soImagens, soVideos, visivelNoSite } from '@/fields/common'
import { recursoFalsosDoPT, todosCopiadosDoPT } from '@/fields/localizacao'
import { auditGlobalChange } from '@/hooks/audit'
import { AA_TEXT, contrastRatio, HEX } from '@/lib/contrast'

const so = (tipo: string) => (data: Record<string, unknown>) => data?.tipo === tipo
/** Fotografia ou vídeo: os dois têm posição e véu. */
const imagemOuVideo = (data: Record<string, unknown>) => data?.tipo === 'fotografia' || data?.tipo === 'video'
/** O texto corrido assenta no fundo: com fotografia em todo o site, ou sempre com vídeo (que fica por trás de todo o site). */
const fundoPorTrasDoTexto = (d: Record<string, unknown> | undefined) => d?.tipo === 'video' || (d?.tipo === 'fotografia' && Boolean(d?.todoOSite))

const cor = (name: 'corClaro' | 'corEscuro', label: string): Field => ({
  name,
  label,
  type: 'text',
  admin: { width: '50%', components: { Field: CAMPO_COR }, condition: so('cor') },
  validate: (v: unknown, { siblingData }: { siblingData: Record<string, unknown> }) =>
    siblingData?.tipo !== 'cor' || (typeof v === 'string' && HEX.test(v)) ? true : 'Escolha uma cor (#rrggbb).',
})

/** Com uma cor, o texto do destaque (cores do Tema) tem de ficar legível nos dois modos (WCAG AA). */
const validarContraste: GlobalBeforeChangeHook = async ({ data, req }) => {
  if (data?.tipo !== 'cor') return data
  const tema = (await req.payload.findGlobal({ slug: 'tema', req, overrideAccess: true })) as unknown as Record<
    'claro' | 'escuro',
    { texto?: string; textoCorpo?: string } | undefined
  >
  const falhas: string[] = []
  for (const [modo, campo, nome] of [
    ['claro', 'corClaro', 'Modo claro'],
    ['escuro', 'corEscuro', 'Modo escuro'],
  ] as const) {
    const fundo = data[campo]
    if (typeof fundo !== 'string' || !HEX.test(fundo)) continue
    for (const [texto, rotulo] of [
      [tema?.[modo]?.texto, 'texto principal'],
      [tema?.[modo]?.textoCorpo, 'texto corrido'],
    ] as const) {
      if (!texto || !HEX.test(texto)) continue
      const r = contrastRatio(texto, fundo)
      if (r < AA_TEXT) falhas.push(`${nome}: ${rotulo} do Tema sobre esta cor: ${r.toFixed(2)}:1 (mínimo ${AA_TEXT}:1)`)
    }
  }
  if (falhas.length) throw new APIError(`Contraste insuficiente (WCAG AA). ${falhas.join(' · ')}`, 400)
  return data
}

/** Campos do Fundo, todos por língua com cópia do português (pedido de 27-11-2026). */
const camposFundo: Field[] = [
  // Um só retângulo (pedido de 11-11-2026): o «Visível no site» afeta todos estes campos.
  caixa(todosCopiadosDoPT([
    visivelNoSite(
      'O fundo escolhido aparece na faixa de destaque da página Início.',
      'Escondido: a faixa do Início fica com a cor do Tema. O fundo escolhido continua guardado.',
    ),
    {
      name: 'tipo',
      label: 'Tipo de fundo',
      type: 'radio',
      defaultValue: 'tema',
      options: [
        { label: 'Cor do Tema (como está)', value: 'tema' },
        { label: 'Outra cor', value: 'cor' },
        { label: 'Fotografia', value: 'fotografia' },
        { label: 'Vídeo (em todo o website)', value: 'video' },
      ],
      admin: { layout: 'horizontal' },
    },
    {
      type: 'row',
      fields: [cor('corClaro', 'Cor no modo claro'), cor('corEscuro', 'Cor no modo escuro')],
    },
    {
      name: 'fotografia', localized: true,
      label: 'Fotografia',
      type: 'upload',
      relationTo: 'media',
      filterOptions: soImagens,
      admin: {
        condition: so('fotografia'),
        description: 'Depois de escolher a fotografia, carregue em «Guardar» no topo da página: só então aparece no site. Horizontal e com pelo menos 1600 px de largura.',
      },
      validate: (v: unknown, { siblingData }: { siblingData: Record<string, unknown> }) =>
        siblingData?.tipo !== 'fotografia' || v ? true : 'Escolha a fotografia.',
    },
    {
      name: 'video', localized: true,
      label: 'Vídeo (MP4 ou WebM, sem som)',
      type: 'upload',
      relationTo: 'media',
      filterOptions: soVideos,
      admin: {
        condition: so('video'),
        description:
          'Fica fixo por trás de todas as páginas: forte no primeiro ecrã, coberto pelo véu por trás do texto. Arranca sozinho, sem som, em ciclo, com botão de pausa. Curto (10 a 20 s) e leve (até ~5 MB).',
      },
      validate: async (value: unknown, { req, siblingData }: { req: PayloadRequest; siblingData: Record<string, unknown> }) => {
        if (siblingData?.tipo !== 'video') return true
        if (!value && !siblingData?.videoURL) return 'Escolha um vídeo ou indique o endereço do vídeo.'
        return (await mimeDe(req, value, 'video/')) || 'Escolha um vídeo (MP4 ou WebM).'
      },
    },
    {
      name: 'videoURL', localized: true,
      label: 'Ou endereço do vídeo (ficheiro MP4 ou WebM, https)',
      type: 'text',
      admin: {
        condition: so('video'),
        description: 'Usado só quando não há vídeo carregado acima. Endereço direto do ficheiro, não de uma página do YouTube ou Vimeo.',
      },
      validate: enderecoVideo,
    },
    {
      name: 'capaVideo', localized: true,
      label: 'Imagem de capa do vídeo',
      type: 'upload',
      relationTo: 'media',
      filterOptions: soImagens,
      admin: {
        condition: so('video'),
        description:
          'Obrigatória. Aparece enquanto o vídeo carrega, com o vídeo em pausa, para quem pediu menos movimento e, por omissão, no telemóvel. De preferência um fotograma do próprio vídeo, horizontal, com pelo menos 1600 px.',
      },
      validate: async (value: unknown, { req, siblingData }: { req: PayloadRequest; siblingData: Record<string, unknown> }) => {
        if (siblingData?.tipo !== 'video') return true
        if (!value) return 'Escolha a imagem de capa do vídeo.'
        return (await mimeDe(req, value, 'image/')) || 'Escolha uma imagem (PNG, JPEG, WebP ou AVIF).'
      },
    },
    {
      name: 'videoNoTelemovel',
      label: 'Mostrar o vídeo também no telemóvel',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        condition: so('video'),
        description: 'Desligado (recomendado): no telemóvel aparece só a imagem de capa, para a página abrir depressa com dados móveis.',
      },
    },
    {
      name: 'todoOSite',
      label: 'Em todo o website',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        condition: so('fotografia'),
        description:
          'Ligado: a fotografia fica por trás de todas as páginas do site, e não só da faixa de destaque do Início. O véu tem de ser de pelo menos 80% para o texto continuar legível (WCAG AA).',
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'ajuste',
          label: 'Ajuste',
          type: 'select',
          defaultValue: 'cobrir',
          options: [
            { label: 'Preencher a faixa', value: 'cobrir' },
            { label: 'Repetir em mosaico', value: 'repetir' },
          ],
          admin: { width: '33%', condition: so('fotografia') },
        },
        {
          name: 'posicao',
          label: 'Parte da imagem que fica à vista',
          type: 'select',
          defaultValue: 'centro',
          options: [
            { label: 'Em cima', value: 'topo' },
            { label: 'Ao centro', value: 'centro' },
            { label: 'Em baixo', value: 'baixo' },
          ],
          admin: { width: '33%', condition: imagemOuVideo },
        },
        {
          name: 'veuTopo',
          label: 'Véu no primeiro ecrã (%)',
          type: 'number',
          min: 40,
          max: 70,
          defaultValue: 40,
          // Por cima do vídeo no primeiro ecrã ficam o título e os botões do destaque: véu de pelo menos 40%.
          validate: (v: unknown, { siblingData }: { siblingData: Record<string, unknown> }) =>
            siblingData?.tipo !== 'video' || (Number(v ?? 40) >= 40 && Number(v ?? 40) <= 70)
              ? true
              : 'No primeiro ecrã, o véu tem de ficar entre 40% e 70% para o título e os botões continuarem legíveis.',
          admin: {
            width: '33%',
            step: 5,
            condition: so('video'),
            components: { Field: CAMPO_PERCENTAGEM },
            description: 'Onde o vídeo aparece com força, por trás da barra do topo e do título. Mínimo 40%.',
          },
        },
        {
          name: 'veu',
          label: 'Véu por trás do texto (%)',
          type: 'number',
          min: 0,
          max: 90,
          defaultValue: 40,
          // Com o fundo por trás do texto corrido (fotografia em todo o site, ou vídeo): véu de pelo menos 80%.
          validate: (v: unknown, { siblingData }: { siblingData: Record<string, unknown> }) =>
            !fundoPorTrasDoTexto(siblingData) || Number(v ?? 0) >= 80
              ? true
              : 'Por trás do texto (em todo o website), o véu tem de ser de pelo menos 80% para o texto continuar legível.',
          admin: {
            width: '33%',
            step: 5,
            condition: imagemOuVideo,
            components: { Field: CAMPO_PERCENTAGEM },
            description: 'Cobre a imagem com a cor de fundo do Tema (clara ou escura) para o texto e os botões continuarem legíveis. Em todo o website (e sempre com vídeo), pelo menos 80%.',
          },
        },
      ],
    },
  ]), { label: 'Fundo do website' }),
]

/**
 * Fundo (Definições): cor ou fotografia atrás da faixa de destaque da página
 * Início, entre a barra de notícias e a barra dos números. Tudo o que está na
 * faixa fica por cima; cabeçalho, barra de notícias, barra dos números e rodapé
 * não mudam. O site aplica-o em lib/fundo.ts.
 */
export const Fundo: GlobalConfig = {
  slug: 'fundo',
  label: 'Fundo',
  admin: {
    group: 'Definições',
    description:
      'Fundo da faixa de destaque da página Início, entre a barra de notícias e a barra dos números, ou, com uma fotografia e «Em todo o website» ou com um vídeo, de todas as páginas. Tudo o que lá está fica por cima.',
  },
  versions: { max: 30 },
  access: { read: anyone, update: socioOnly },
  // Valores `false` e 0 do PT nas línguas sem valor próprio (o Payload não recorre ao PT com eles).
  hooks: { beforeChange: [validarContraste], afterChange: [auditGlobalChange], afterRead: [recursoFalsosDoPT('fundo', camposFundo)] },
  fields: camposFundo,
}
