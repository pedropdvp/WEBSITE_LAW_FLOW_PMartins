import type { Field, PayloadRequest, Where } from 'payload'

/**
 * Seletor de cor do back-office (paleta ao estilo do Word, seletor do sistema e
 * hexadecimal). Usar em todos os campos de cor: admin.components.Field.
 */
export const CAMPO_COR = '@/components/admin/CorField#CorField'
/** Percentagem com deslizador (transparência da barra, véus do fundo). */
export const CAMPO_PERCENTAGEM = '@/components/admin/CampoPercentagem#CampoPercentagem'

/** Endereço direto de um vídeo: https (ou localhost em desenvolvimento). */
export function enderecoVideo(value: unknown): true | string {
  if (!value) return true
  const ok =
    typeof value === 'string' && /^(https:\/\/|http:\/\/localhost[:/])\S+$/i.test(value.trim())
  return ok || 'Use um endereço completo começado por https://.'
}

/**
 * "Visível", igual em todo o back-office: ligado por defeito; desligado, o
 * objeto deixa de aparecer no site mas continua guardado e editável. Para
 * registos de coleções (barra lateral) e para linhas de listas e blocos.
 */
const DESCRICAO_VISIVEL = 'Desligado: não aparece no site; continua guardado e pode voltar a ligar-se.'

/**
 * «Visível no site» em primeiro lugar no formulário, com o mesmo quadro de
 * todos os menus (InterruptorVisivel.tsx). Grava com o «Guardar» da página.
 */
export const visivelNoSite = (
  sim: string,
  nao: string,
  extra: { nota?: string; cell?: boolean; condition?: (data: Record<string, unknown>) => boolean } = {},
): Field => ({
  name: 'visivel',
  label: 'Visível no site',
  type: 'checkbox',
  defaultValue: true,
  ...(extra.cell ? { index: true } : {}),
  admin: {
    ...(extra.condition ? { condition: extra.condition } : {}),
    components: {
      Field: { path: '@/components/admin/InterruptorVisivel#CampoVisivelNoSite', clientProps: { sim, nao, ...(extra.nota ? { nota: extra.nota } : {}) } },
      ...(extra.cell ? { Cell: '@/components/admin/VisivelCell#VisivelCell' } : {}),
    },
  },
})

export const visivelField: Field = {
  name: 'visivel',
  label: 'Visível',
  type: 'checkbox',
  defaultValue: true,
  index: true,
  admin: {
    position: 'sidebar',
    description: DESCRICAO_VISIVEL,
    components: { Cell: '@/components/admin/VisivelCell#VisivelCell' },
  },
}

export const visivelLinha: Field = {
  name: 'visivel',
  label: 'Visível',
  type: 'checkbox',
  defaultValue: true,
}

/**
 * Aviso no topo do formulário das coleções com aprovação: para Advogados e
 * Assistentes, as alterações ficam em rascunho até um Sócio as publicar.
 * Só apresentação (sem dados guardados).
 */
export const avisoRascunho: Field = {
  name: 'avisoRascunho',
  type: 'ui',
  admin: { components: { Field: '@/components/admin/AvisoRascunho#AvisoRascunho' } },
}

/** "Visível" de uma secção (por exemplo, um separador da Página Início). */
export function visivelSeccao(name: string): Field {
  return { name, label: 'Visível', type: 'checkbox', defaultValue: true, admin: { description: DESCRICAO_VISIVEL } }
}

/** Filtro das listas do site: tudo o que não foi desligado (registos antigos sem valor contam como visíveis). */
export const soVisiveis: Where = { visivel: { not_equals: false } }

/** Para listas e blocos dentro de um registo. */
export function visiveis<T extends { visivel?: boolean | null }>(linhas: T[] | null | undefined): T[] {
  return (linhas ?? []).filter((l) => l.visivel !== false)
}

/** Campos de imagem só mostram e aceitam imagens; o campo de vídeo só vídeos. */
export const soImagens: Where = { mimeType: { contains: 'image/' } }
export const soVideos: Where = { mimeType: { contains: 'video/' } }
/** Logotipo (Início → Cabeçalho): imagem (PNG, JPG, WebP, GIF) ou vídeo. */
export const soImagensOuVideos: Where = { or: [soImagens, soVideos] }

/**
 * Confirma no servidor o tipo do ficheiro escolhido. Necessário porque uma
 * validação própria substitui a do Payload, que é a que aplica o filterOptions.
 * Devolve true se o campo estiver vazio ou o tipo for o esperado.
 */
export async function mimeDe(req: PayloadRequest, value: unknown, prefixo: 'image/' | 'video/'): Promise<boolean> {
  if (!value) return true
  const id = typeof value === 'object' ? (value as { id?: number | string }).id : (value as number | string)
  if (id == null) return false
  const doc = await req.payload
    .findByID({ collection: 'media', id, depth: 0, overrideAccess: true, req })
    .catch(() => null)
  return Boolean(doc?.mimeType?.startsWith(prefixo))
}

/** Validação do logotipo: aceita uma imagem ou um vídeo da biblioteca de media. */
export async function imagemOuVideo(value: unknown, { req }: { req: PayloadRequest }): Promise<true | string> {
  if (!value) return true
  const id = typeof value === 'object' ? (value as { id?: number | string }).id : (value as number | string)
  if (id == null) return 'Escolha uma imagem (PNG, JPG, WebP ou GIF) ou um vídeo (MP4 ou WebM).'
  const doc = await req.payload
    .findByID({ collection: 'media', id, depth: 0, overrideAccess: true, req })
    .catch(() => null)
  const tipo = doc?.mimeType ?? ''
  return tipo.startsWith('image/') || tipo.startsWith('video/')
    ? true
    : 'Escolha uma imagem (PNG, JPG, WebP ou GIF) ou um vídeo (MP4 ou WebM).'
}

export function slugify(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/&/g, ' e ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

/**
 * URL limpo (ex.: /equipa/ana-ferreira), gerado do título se ficar vazio.
 * Traduzível nas fichas com endereço traduzido (/en/practice-areas/…): Áreas,
 * Artigos e Páginas. Advogados e escritórios mantêm o mesmo em todas as línguas.
 */
export function slugField(source: string, { traduzivel = false }: { traduzivel?: boolean } = {}): Field {
  return {
    name: 'slug',
    localized: traduzivel,
    type: 'text',
    required: true,
    unique: true,
    index: true,
    admin: {
      position: 'sidebar',
      description: 'Endereço da página. Gerado automaticamente; altere só se necessário.',
    },
    hooks: {
      beforeValidate: [
        async ({ value, data, req, originalDoc, collection }) => {
          const titulo = String(data?.[source] ?? '')
          // Noutra língua, um slug igual ao português (ex.: depois de «Copiar do português») segue o título traduzido.
          if (traduzivel && req?.locale && req.locale !== 'pt' && originalDoc?.id && collection?.slug) {
            // Sem passar o req: com ele, o Payload passava req.locale para 'pt' e o resto da gravação ia para o português.
            const pt = await req.payload
              .findByID({ collection: collection.slug as 'paginas', id: originalDoc.id, locale: 'pt', fallbackLocale: false, depth: 0, draft: true, overrideAccess: true, select: { slug: true } })
              .catch(() => null)
            const slugPT = (pt as { slug?: string | null } | null)?.slug ?? null
            return slugNaLingua({ valor: typeof value === 'string' ? value : null, titulo, slugPT })
          }
          const base = typeof value === 'string' && value ? value : titulo
          return base ? slugify(base) : value
        },
      ],
    },
  }
}

/**
 * Slug de uma ficha noutra língua. Vazio, ou ainda igual ao português com o
 * título já traduzido: gera-se do título. Escrito à mão (diferente do PT):
 * fica como está.
 */
export function slugNaLingua({ valor, titulo, slugPT }: { valor: string | null; titulo: string; slugPT: string | null }): string | null {
  const doTitulo = titulo ? slugify(titulo) : ''
  if (!valor) return doTitulo || valor
  if (slugPT && valor === slugPT && doTitulo && doTitulo !== slugPT) return doTitulo
  return slugify(valor)
}

/** Separador SEO: modelo automático "Título | Escritório Exemplo" quando fica vazio. */
export const seoField: Field = {
  name: 'seo',
  type: 'group',
  label: 'SEO',
  admin: { description: 'Deixe vazio para usar o título da página e um resumo automático.' },
  fields: [
    {
      name: 'titulo',
      label: 'Meta título',
      type: 'text',
      localized: true,
      maxLength: 60,
    },
    {
      name: 'descricao',
      label: 'Meta descrição',
      type: 'textarea',
      localized: true,
      maxLength: 155,
    },
    { name: 'imagem', localized: true, label: 'Imagem de partilha (1200 × 630)', type: 'upload', relationTo: 'media', filterOptions: soImagens },
  ],
}

export const ordemField: Field = {
  name: 'ordem',
  label: 'Ordem de apresentação',
  type: 'number',
  defaultValue: 100,
  admin: { position: 'sidebar' },
}

/**
 * Retângulo de campos por tema (pedido de 11-11-2026): um grupo sem nome, só
 * visual. Os campos continuam no mesmo sítio dos dados (sem migração), e o
 * «Visível» fica no mesmo retângulo dos campos que afeta. O aspeto está em
 * custom.scss (.group-field--top-level).
 */
export function caixa(fields: Field[], extra: { label?: string; description?: string; site?: boolean } = {}): Field {
  return {
    type: 'group',
    label: extra.label ?? false,
    admin: {
      // site: «Visível no site» e onde aparece no website, num só retângulo azul (como nas listas).
      className: extra.site ? 'wsb-caixa wsb-caixa--site' : 'wsb-caixa',
      ...(extra.description ? { description: extra.description } : {}),
    },
    fields,
  } as Field
}

/* Distâncias verticais e tamanhos de letra (pedido de 28-11-2026): em todos os menus, sempre com
 * «Por defeito» em primeiro, que é a medida atual do design. O site só muda o que não for «Por defeito». */

export const POR_DEFEITO = 'padrao'
const DISTANCIAS_PX = [0, 4, 8, 12, 16, 20, 24, 32, 40, 48, 56, 64, 80, 96, 128, 160]
const TAMANHOS_PX = [12, 13, 14, 15, 16, 17, 18, 20, 22, 24, 28, 32, 36, 40, 48, 56, 64]

/** Uma distância vertical: «Por defeito (atual: N px)» ou um valor em px. `atual` em texto quando muda com o ecrã. */
export function distancia(name: string, label: string, atual: number | string): Field {
  return {
    name,
    label,
    type: 'select',
    defaultValue: POR_DEFEITO,
    options: [
      { label: `Por defeito (atual: ${typeof atual === 'number' ? `${atual} px` : atual})`, value: POR_DEFEITO },
      ...DISTANCIAS_PX.map((px) => ({ label: px === 0 ? 'Sem distância (0 px)' : `${px} px`, value: String(px) })),
    ],
    admin: { width: '50%' },
  } as Field
}

/** Retângulo «Distâncias verticais», guardado no grupo `distancias` (de cima para baixo). */
export function distancias(itens: [name: string, label: string, atual: number | string][], description?: string): Field {
  return {
    name: 'distancias',
    label: 'Distâncias verticais',
    type: 'group',
    admin: {
      className: 'wsb-caixa',
      description: description ?? 'De cima para baixo. «Por defeito» mantém a distância atual do design.',
    },
    fields: [{ type: 'row', fields: itens.map(([n, l, px]) => distancia(n, l, px)) }],
  } as Field
}

/** Tamanho de letra de um grupo de textos: «Por defeito» ou um valor em px. */
export function tamanhoLetra(name: string, label: string, atual: string): Field {
  return {
    name,
    label,
    type: 'select',
    defaultValue: POR_DEFEITO,
    options: [
      { label: `Por defeito (atual: ${atual})`, value: POR_DEFEITO },
      ...TAMANHOS_PX.map((px) => ({ label: `${px} px`, value: String(px) })),
    ],
  } as Field
}
