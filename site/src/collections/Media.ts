import type { CollectionConfig } from 'payload'

import { anyone, socioOnly, staffOnly } from '@/access/roles'
import { guardarEnvioDireto, reporEnvioDireto } from '@/hooks/original-upload'

/** Limite de tamanho por ficheiro (aplicado em payload.config.ts). */
export const MEDIA_MAX_MB = 50

/**
 * Biblioteca de media pública (fotografias, imagens de páginas, logotipo e
 * vídeos curtos para o destaque da página Início).
 * Em desenvolvimento os ficheiros ficam em ./media; em produção passam para um
 * armazenamento S3 compatível na UE e o vídeo para streaming adaptativo (Mux ou
 * Bunny Stream), a escolher com o alojamento.
 */
export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Ficheiro', plural: 'Biblioteca de media' },
  admin: {
    // Em Definições (pedido de 04-11-2026).
    group: 'Definições',
    description: `Imagens (PNG, JPEG, WebP, AVIF, GIF), vídeos (MP4, WebM) e PDF públicos (artigos) até ${MEDIA_MAX_MB} MB. O texto alternativo é obrigatório. Documentos privados vão para Área reservada > Documentos.`,
  },
  access: {
    read: anyone,
    create: staffOnly,
    update: staffOnly,
    delete: socioOnly,
  },
  // GIF e WebP: o original fica no Blob tal como foi enviado (ver hooks/original-upload.ts).
  hooks: { beforeOperation: [guardarEnvioDireto], beforeChange: [reporEnvioDireto] },
  upload: {
    staticDir: 'media',
    // Sem SVG: um SVG servido do próprio domínio pode executar scripts.
    // GIF para o logotipo (Início → Cabeçalho): o site serve o original, com a animação intacta.
    mimeTypes: ['image/png', 'image/jpeg', 'image/webp', 'image/avif', 'image/gif', 'video/mp4', 'video/webm', 'application/pdf'],
    focalPoint: true,
    // O original fica intacto (o logotipo não pode ser alterado); só as
    // variantes redimensionadas são convertidas para WebP.
    imageSizes: [
      { name: 'cartao', width: 560, height: 700, position: 'centre', formatOptions: { format: 'webp' } },
      { name: 'largo', width: 1600, formatOptions: { format: 'webp' } },
    ],
  },
  fields: [
    {
      name: 'alt',
      label: 'Texto alternativo',
      type: 'text',
      required: true,
      localized: true,
      admin: {
        description:
          'Descreva o que a imagem ou o vídeo mostra, para leitores de ecrã. Ex.: "Fotografia de Rui Costa" ou "Vídeo do escritório de Lisboa".',
      },
    },
  ],
}
