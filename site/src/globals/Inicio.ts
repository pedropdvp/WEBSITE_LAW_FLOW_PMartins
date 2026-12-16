import type { Field, GlobalConfig, PayloadRequest } from 'payload'

import { anyone, socioOnly } from '@/access/roles'
import { copiadoDoPT, listaPorLingua } from '@/fields/localizacao'
import { auditGlobalChange } from '@/hooks/audit'
import { caixa, CAMPO_COR, CAMPO_PERCENTAGEM, distanciaComAlcance, distancias, enderecoVideo, fundoDaPagina, imagemOuVideo, mimeDe, POR_DEFEITO, soImagens, soImagensOuVideos, soVideos, tamanhoLetra, visivelLinha, visivelSeccao } from '@/fields/common'
import { AA_TEXT, contrastRatio, HEX } from '@/lib/contrast'
import { ESPESSURAS, FONTES_DESTAQUE } from '@/lib/letra-destaque'

/** Cor do texto da barra do topo em cada modo (--ink-body do .hdr): o fundo escolhido tem de o deixar ler. */
const TEXTO_BARRA = { claro: '#333333', escuro: '#c5cad6' } as const

const MIN_IMAGENS = 2
const MAX_IMAGENS = 10
/** Limite de caracteres por defeito para uma notícia na barra. */
const LIMITE_NOTICIAS_DEFEITO = 1000

/** Cor em #rrggbb. */
function corHex(value: unknown): true | string {
  return typeof value === 'string' && HEX.test(value) ? true : 'Use o formato #rrggbb.'
}

/** O texto mais claro e mais pequeno da faixa de confiança (--dark-band-muted, 13 px): a cor do fundo tem de o deixar ler. */
const TEXTO_FAIXA_CONFIANCA = '#afb6c6'

/** Cor própria do fundo da faixa de confiança: #rrggbb e escura o bastante para os textos claros da faixa (WCAG AA). */
function corFaixa(value: unknown): true | string {
  if (!value) return true
  const fmt = corHex(value)
  if (fmt !== true) return fmt
  const r = contrastRatio(value as string, TEXTO_FAIXA_CONFIANCA)
  return r >= AA_TEXT
    ? true
    : `Cor demasiado clara para os textos claros da faixa: contraste ${r.toFixed(2)}:1 (mínimo ${AA_TEXT}:1, WCAG AA). Escolha uma cor mais escura.`
}

/**
 * Cor do título ou do subtítulo do destaque, uma por modo: #rrggbb e, quando o fundo do destaque é conhecido
 * (cor do Tema ou outra cor, em Definições › Fundo), com contraste AA. Com fotografia ou vídeo não há como
 * medir: o escritório confirma à vista.
 */
function corDoDestaque(modo: 'claro' | 'escuro') {
  return async (value: unknown, { req }: { req: PayloadRequest }): Promise<true | string> => {
    if (!value) return true
    if (typeof value !== 'string' || !HEX.test(value)) return 'Use o formato #rrggbb.'
    const fundo = await req.payload.findGlobal({ slug: 'fundo', depth: 0, overrideAccess: true, req }).catch(() => null)
    const tipo = fundo?.visivel === false ? 'tema' : fundo?.tipo
    const campo = modo === 'claro' ? fundo?.corClaro : fundo?.corEscuro
    const superficie =
      tipo === 'cor' ? campo : tipo === 'tema' || !tipo ? (modo === 'claro' ? '#ffffff' : '#141d32') : null
    if (typeof superficie !== 'string' || !HEX.test(superficie)) return true
    const r = contrastRatio(value, superficie)
    return r >= AA_TEXT ? true : `Contraste insuficiente com o fundo do destaque no modo ${modo}: ${r.toFixed(2)}:1 (mínimo ${AA_TEXT}:1, WCAG AA).`
  }
}

/** Ligação de uma notícia: endereço https ou caminho interno (/artigos/...). */
function ligacaoNoticia(value: unknown): true | string {
  if (!value) return true
  const ok = typeof value === 'string' && /^(https:\/\/\S+|\/\S*)$/.test(value.trim())
  return ok || 'Use um endereço começado por https:// ou um caminho do site começado por /.'
}

/** Tamanho, tipo de letra, espessura e itálico de um texto do destaque (grupo `letra`). */
function letraDe(nome: 'titulo' | 'subtitulo', rotulo: string, tamanhoAtual: string, espessuraAtual: string): Field[] {
  return [
    tamanhoLetra(`${nome}Tamanho`, `${rotulo}: tamanho`, tamanhoAtual),
    {
      name: `${nome}Fonte`,
      label: `${rotulo}: tipo de letra`,
      type: 'select',
      defaultValue: POR_DEFEITO,
      options: [{ label: 'Por defeito (a do Tema)', value: POR_DEFEITO }, ...FONTES_DESTAQUE],
    },
    {
      name: `${nome}Espessura`,
      label: `${rotulo}: espessura`,
      type: 'select',
      defaultValue: POR_DEFEITO,
      options: [{ label: `Por defeito (atual: ${espessuraAtual})`, value: POR_DEFEITO }, ...ESPESSURAS],
    },
    { name: `${nome}Italico`, label: `${rotulo} em itálico`, type: 'checkbox', defaultValue: false },
  ]
}

/** Página Início: cabeçalho (logotipo animado), hero com imagem, vídeo ou carrossel, barra de notícias, faixa de confiança e chamadas. */
export const Inicio: GlobalConfig = {
  slug: 'inicio',
  label: 'Início',
  admin: { group: 'Menus' },
  versions: { max: 30 },
  access: { read: anyone, update: socioOnly },
  hooks: { afterChange: [auditGlobalChange] },
  // Retângulos (pedido de 11-11-2026): 1) «Visível no site» e onde aparece no website;
  // 2) todos os separadores, de «Cabeçalho» a «Secção Equipa», com os seus «Visível».
  fields: [
    caixa([
      // «Visível no site»: a entrada Início nos menus (a página inicial abre sempre). Muda logo.
      {
        name: 'visivelNoSite',
        type: 'ui',
        admin: { components: { Field: { path: '@/components/admin/InterruptorVisivel#InterruptorVisivel', clientProps: { alvo: 'inicio' } } } },
      },
      // Quadro «Menu do site»: a entrada Início nos menus do topo e do rodapé.
      {
        name: 'menuDoSite',
        type: 'ui',
        admin: { components: { Field: { path: '@/components/admin/MenuDoSite#MenuDoSiteCampo', clientProps: { destino: '/', nome: 'Início', semVisivel: true } } } },
      },
    ], { site: true }),
    caixa([
      {
        type: 'tabs',
        tabs: [
          {
            label: 'Cabeçalho (logotipo)',
            description:
              'Logotipo do site: barra do topo em todas as páginas, menu lateral e ecrã de entrada do back-office. Há uma versão para o modo claro e outra para o modo escuro; o site mostra a do tema do visitante. Cada versão pode ser uma imagem (PNG, JPG, WebP ou GIF, animado ou não) ou um vídeo (MP4 ou WebM, sem som). Use só ficheiros oficiais, tal como foram entregues: o logotipo não pode ser recolorido, recortado nem redesenhado. Um vídeo anima ao abrir o site e fica no último fotograma (ou repete, com "Em loop"); se durar mais de 5 segundos ou estiver em loop, aparece um botão de pausa (regra WCAG 2.2.2), e quem tem "reduzir movimento" ligado vê logo o último fotograma. Um GIF animado não tem botão de pausa: deve tocar uma vez e parar em 5 segundos ou menos.',
            fields: [
              visivelSeccao('logotipoAnimadoVisivel'),
              // Nomes antigos dos campos mantidos (logotipoAnimadoClaro = modo claro, logotipoAnimado = modo escuro),
              // para não mexer na base de dados. Ver lib/logotipo.ts.
              {
                name: 'logotipoAnimadoClaro',
                label: 'Logotipo para o modo claro (imagem PNG, JPG, WebP ou GIF, ou vídeo MP4 ou WebM)',
                type: 'upload',
                relationTo: 'media',
                filterOptions: soImagensOuVideos,
                admin: {
                  description:
                    'Ficheiro oficial para fundos claros (a barra do topo é branca no modo claro). Também é o ícone do separador e a imagem de partilha quando não há outros em Definições → Marca.',
                },
                validate: imagemOuVideo,
              },
              {
                name: 'logotipoAnimadoClaroURL',
                label: 'Ou endereço do logotipo do modo claro (imagem ou vídeo, https)',
                type: 'text',
                admin: {
                  description:
                    'Usado só quando não há ficheiro carregado acima. Tem de ser o endereço direto do ficheiro (.png, .jpg, .webp, .gif, .mp4 ou .webm), não de uma página do YouTube ou Vimeo.',
                },
                validate: enderecoVideo,
              },
              {
                name: 'logotipoAnimado',
                label: 'Logotipo para o modo escuro (imagem PNG, JPG, WebP ou GIF, ou vídeo MP4 ou WebM)',
                type: 'upload',
                relationTo: 'media',
                filterOptions: soImagensOuVideos,
                admin: {
                  description:
                    'Ficheiro oficial para fundos escuros (versão invertida). Opcional: sem ele, o modo escuro mostra o logotipo do modo claro (uma imagem assenta numa placa branca). Num vídeo, a proporção recomendada é 11 : 3 (ex.: 440 × 120 px), fundo #131313; outras proporções ficam centradas.',
                },
                validate: imagemOuVideo,
              },
              {
                name: 'logotipoAnimadoURL',
                label: 'Ou endereço do logotipo do modo escuro (imagem ou vídeo, https)',
                type: 'text',
                admin: {
                  description:
                    'Usado só quando não há ficheiro carregado acima. Tem de ser o endereço direto do ficheiro, não de uma página do YouTube ou Vimeo.',
                },
                validate: enderecoVideo,
              },
              {
                type: 'row',
                admin: {
                  condition: (data) =>
                    Boolean(
                      data?.logotipoAnimado ||
                        data?.logotipoAnimadoURL ||
                        data?.logotipoAnimadoClaro ||
                        data?.logotipoAnimadoClaroURL,
                    ),
                },
                fields: [
                  {
                    name: 'logotipoVelocidade',
                    label: 'Velocidade da animação (só vídeo)',
                    type: 'select',
                    defaultValue: 'duracao',
                    required: true,
                    options: [
                      { label: 'Duração do vídeo (segundos)', value: 'duracao' },
                      { label: 'Velocidade normal', value: 'normal' },
                    ],
                  },
                  {
                    name: 'logotipoDuracao',
                    label: 'Duração do vídeo (seg)',
                    type: 'number',
                    defaultValue: 5,
                    min: 1,
                    max: 60,
                    admin: {
                      condition: (data) => data?.logotipoVelocidade !== 'normal',
                      step: 0.5,
                      description:
                        'A animação é acelerada ou abrandada para durar este tempo. Até 5 segundos dispensa o botão de pausa. Não se aplica a imagens: um GIF toca à velocidade com que foi feito.',
                    },
                  },
                  { name: 'logotipoEmLoop', label: 'Em loop (só vídeo)', type: 'checkbox', defaultValue: false },
                ],
              },
              // Segundo logotipo, lado a lado com o primeiro (pedido de 27-11-2026): mesma altura (o segundo é
              // redimensionado para a altura do primeiro), alinhados por baixo; espaço entre os dois à escolha.
              {
                name: 'segundoLogotipoVisivel',
                label: 'Segundo logotipo visível',
                type: 'checkbox',
                defaultValue: true,
                admin: { description: 'Ao lado do logotipo do site, na barra do topo. Escondido: o ficheiro continua guardado.' },
              },
              {
                type: 'row',
                fields: [
                  {
                    name: 'segundoLogotipoClaro',
                    label: 'Segundo logotipo: modo claro (imagem)',
                    type: 'upload',
                    relationTo: 'media',
                    filterOptions: soImagens,
                    admin: { width: '50%', description: 'Ficheiro oficial, tal como foi entregue. Fica com a altura do primeiro logotipo.' },
                  },
                  {
                    name: 'segundoLogotipoEscuro',
                    label: 'Segundo logotipo: modo escuro (imagem, opcional)',
                    type: 'upload',
                    relationTo: 'media',
                    filterOptions: soImagens,
                    admin: { width: '50%', description: 'Versão para fundos escuros. Sem ela, o modo escuro mostra a do modo claro numa placa branca.' },
                  },
                ],
              },
              {
                name: 'logotiposEspaco',
                label: 'Espaço entre os dois logotipos (px)',
                type: 'number',
                defaultValue: 0,
                min: 0,
                max: 64,
                admin: {
                  step: 4,
                  condition: (data) => Boolean(data?.segundoLogotipoClaro || data?.segundoLogotipoEscuro),
                  description: '0 = juntos, lado a lado. Os dois ficam sempre alinhados por baixo.',
                },
              },
              // Fundos do cabeçalho (pedido de 16-12-2026): a) a barra do topo (logotipo e botões);
              // b) a faixa por trás da barra flutuante, do topo do ecrã até ao início da página.
              fundoDaPagina('barraFundo', 'Fundo da barra do topo', {
                transparente: true,
                texto: TEXTO_BARRA,
                rotuloTema: 'Cor do Tema (como está)',
                descricao:
                  'A barra com o logotipo e os botões do lado direito. «Transparente» deixa ver o que está por trás no primeiro ecrã e volta à cor do Tema ao descer a página, para o menu se ler. Os textos da barra são negros no modo claro e claros no modo escuro: com fotografia ou cor, confirme que se leem bem.',
              }),
              fundoDaPagina('faixaFundo', 'Fundo da faixa por trás da barra flutuante', {
                veu: false,
                texto: null,
                rotuloTema: 'Sem fundo próprio (como está)',
                descricao:
                  'O espaço maior que vai do topo do ecrã até ao início da página, por trás da barra flutuante (Definições › Cabeçalho › Estilo da barra = Flutuante). Com a barra clássica não existe e esta escolha não tem efeito.',
              }),
            ],
          },
          {
            label: 'Destaque (hero)',
            description:
              'Os botões do destaque ("Marcar consulta", "Conhecer a equipa") editam-se em Links, com "Onde aparece" = Botões do destaque.',
            fields: [
              visivelSeccao('destaqueVisivel'),
              { name: 'kicker', label: 'Etiqueta', type: 'text', localized: true },
              { name: 'titulo', label: 'Título', type: 'textarea', required: true, localized: true },
              { name: 'subtitulo', label: 'Subtítulo', type: 'textarea', localized: true },
              // Letra do título e do subtítulo; «Por defeito» = o aspeto atual do design.
              {
                name: 'letra',
                label: 'Letra do título e do subtítulo',
                type: 'group',
                admin: {
                  className: 'wsb-caixa',
                  description:
                    '«Por defeito» mantém o aspeto atual. Vale para todas as línguas. No telemóvel, os tamanhos grandes são reduzidos para o texto caber.',
                },
                fields: [
                  { type: 'row', fields: letraDe('titulo', 'Título', '48 px; 34 px no telemóvel', 'Negrito') },
                  { type: 'row', fields: letraDe('subtitulo', 'Subtítulo', '18 px', 'Normal') },
                ],
              },
              // Cores do título e do subtítulo, uma por modo; vazio = a cor atual do design.
              {
                name: 'cores',
                label: 'Cores do título e do subtítulo',
                type: 'group',
                admin: {
                  className: 'wsb-caixa',
                  description:
                    'Vazio mantém a cor atual. Uma cor para o modo claro e outra para o escuro. Sobre o fundo do Tema ou sobre outra cor (Definições › Fundo) o contraste tem de ser AA; sobre fotografia ou vídeo, confirme à vista. Vale para todas as línguas.',
                },
                fields: [
                  {
                    type: 'row',
                    fields: [
                      { name: 'tituloCorClaro', label: 'Título: cor no modo claro', type: 'text', admin: { width: '50%', components: { Field: CAMPO_COR } }, validate: corDoDestaque('claro') },
                      { name: 'tituloCorEscuro', label: 'Título: cor no modo escuro', type: 'text', admin: { width: '50%', components: { Field: CAMPO_COR } }, validate: corDoDestaque('escuro') },
                    ],
                  },
                  {
                    type: 'row',
                    fields: [
                      { name: 'subtituloCorClaro', label: 'Subtítulo: cor no modo claro', type: 'text', admin: { width: '50%', components: { Field: CAMPO_COR } }, validate: corDoDestaque('claro') },
                      { name: 'subtituloCorEscuro', label: 'Subtítulo: cor no modo escuro', type: 'text', admin: { width: '50%', components: { Field: CAMPO_COR } }, validate: corDoDestaque('escuro') },
                    ],
                  },
                ],
              },
              {
                name: 'videoVisivel',
                label: 'Vídeo visível',
                type: 'checkbox',
                defaultValue: true,
                admin: {
                  description:
                    'Desligado: o vídeo (carregado ou por endereço) deixa de aparecer no destaque e volta a imagem; o vídeo fica guardado e basta ligar de novo.',
                },
              },
              {
                name: 'video', localized: true,
                label: 'Vídeo (MP4 ou WebM, sem som)',
                type: 'upload',
                relationTo: 'media',
                filterOptions: soVideos,
                admin: {
                  description:
                    'Com um vídeo escolhido, a página Início mostra-o: arranca sozinho, sem som, em ciclo, com botão de pausa. Para voltar à imagem, retire o vídeo.',
                },
                validate: async (value: unknown, { req }: { req: PayloadRequest }) =>
                  (await mimeDe(req, value, 'video/')) || 'Escolha um vídeo (MP4 ou WebM).',
              },
              {
                name: 'imagem', localized: true,
                label:
                  'Imagem (mostrada quando não há vídeo, ou antes do vídeo se a opção abaixo estiver ativa)',
                type: 'upload',
                relationTo: 'media',
                filterOptions: soImagens,
                validate: async (value: unknown, { req }: { req: PayloadRequest }) =>
                  (await mimeDe(req, value, 'image/')) ||
                  'Escolha uma imagem (PNG, JPEG, WebP ou AVIF).',
              },
              // A imagem fica por detrás do texto (computador): estas duas afinam a leitura de uma e de outro.
              {
                type: 'row',
                fields: [
                  {
                    name: 'imagemTransparencia',
                    label: 'Transparência da fotografia (%)',
                    type: 'number',
                    defaultValue: 0,
                    min: 0,
                    max: 100,
                    admin: {
                      step: 5,
                      components: { Field: CAMPO_PERCENTAGEM },
                      description: '0 mostra a fotografia inteira; quanto maior o valor, mais esbatida fica (100 esconde-a).',
                    },
                  },
                  {
                    name: 'textoTransparencia',
                    label: 'Transparência do retângulo de texto (%)',
                    type: 'number',
                    defaultValue: 15,
                    min: 0,
                    max: 100,
                    admin: {
                      step: 5,
                      components: { Field: CAMPO_PERCENTAGEM },
                      description:
                        'No computador, o texto assenta num retângulo por cima da fotografia. 0 é um retângulo opaco; 100 não tem retângulo. Confirme nos modos claro e escuro que o texto continua a ler-se bem.',
                    },
                  },
                ],
              },
              {
                name: 'videoURL', localized: true,
                label: 'Ou endereço do vídeo (ficheiro MP4 ou WebM, https)',
                type: 'text',
                admin: {
                  description:
                    'Usado só quando não há vídeo carregado acima. Tem de ser o endereço direto do ficheiro, não de uma página do YouTube ou Vimeo.',
                },
                validate: enderecoVideo,
              },
              {
                name: 'imagemAntesDoVideo',
                label: 'Mostrar a imagem antes de o vídeo arrancar',
                type: 'checkbox',
                defaultValue: false,
                admin: {
                  condition: (data) => Boolean(data?.video || data?.videoURL),
                  description:
                    'Ativo: a imagem acima aparece enquanto o vídeo carrega. Inativo: nada aparece antes do vídeo.',
                },
              },
              {
                name: 'videoOcupaDestaque',
                label: 'Vídeo ou carrossel a ocupar todo o destaque (no lugar do texto)',
                type: 'checkbox',
                defaultValue: false,
                admin: {
                  condition: (data) => Boolean(data?.video || data?.videoURL || data?.carrosselAtivo),
                  description:
                    'Ativo: o vídeo (ou o carrossel) estende-se para a esquerda até ao início do texto e ocupa a largura do texto e a sua, inteiro (16:9, sem cortes, por isso fica mais alto); o texto e os botões deixam de se ver (o título continua a ser lido pelos leitores de ecrã e pelos motores de pesquisa). Inativo: volta o texto à esquerda e o vídeo à direita, como antes. O texto não se perde.',
                },
              },
            ],
          },
          {
            label: 'Carrossel',
            description:
              'Carrossel de imagens no destaque da página Início, no lugar do vídeo e exatamente no mesmo espaço. Avança sozinho e tem sempre botões de anterior, pausa e seguinte (regra WCAG 2.2.2); quem tem "reduzir movimento" ligado vê-o parado. A opção de ocupar todo o destaque (separador Destaque) aplica-se também ao carrossel.',
            fields: [
              {
                name: 'carrosselAtivo',
                label: 'Visível',
                type: 'checkbox',
                defaultValue: false,
                admin: {
                  description:
                    'Ativo: o destaque mostra o carrossel em vez do vídeo, exatamente no mesmo espaço. Inativo: volta o vídeo (ou a imagem). As imagens não se perdem.',
                },
              },
              // Listas por língua, com cópia do português (pedido de 27-11-2026): quais imagens e por que ordem.
              listaPorLingua({
                name: 'carrosselImagens',
                label: 'Imagens do carrossel',
                labels: { singular: 'Imagem', plural: 'Imagens' },
                type: 'array',
                maxRows: MAX_IMAGENS,
                admin: {
                  condition: (data) => Boolean(data?.carrosselAtivo),
                  description: `Entre ${MIN_IMAGENS} e ${MAX_IMAGENS} imagens; o número de imagens é o número de linhas que acrescentar. Definição recomendada: 1920 × 1080 px (proporção 16:9, a do espaço do vídeo), JPEG, WebP ou AVIF, até 500 KB cada. Imagens com outras dimensões ajustam-se ao espaço conforme a opção "Ajuste das imagens".`,
                },
                validate: (
                  value: unknown,
                  { siblingData }: { siblingData: Record<string, unknown> },
                ) => {
                  // Contam só as imagens visíveis: são essas que o carrossel mostra.
                  const n = Array.isArray(value)
                    ? value.filter((v) => (v as { visivel?: boolean })?.visivel !== false).length
                    : typeof value === 'number'
                      ? value
                      : 0
                  return !siblingData?.carrosselAtivo || n >= MIN_IMAGENS
                    ? true
                    : `Com o carrossel visível, coloque pelo menos ${MIN_IMAGENS} imagens visíveis.`
                },
                fields: [
                  visivelLinha,
                  {
                    name: 'imagem', localized: true,
                    type: 'upload',
                    relationTo: 'media',
                    filterOptions: soImagens,
                    required: true,
                    validate: async (value: unknown, { req }: { req: PayloadRequest }) =>
                      (await mimeDe(req, value, 'image/')) ||
                      'Escolha uma imagem (PNG, JPEG, WebP ou AVIF).',
                  },
                  {
                    name: 'legenda',
                    label: 'Legenda (opcional)',
                    type: 'text',
                    localized: true,
                    maxLength: 120,
                  },
                ],
              }),
              {
                type: 'row',
                admin: { condition: (data) => Boolean(data?.carrosselAtivo) },
                fields: [
                  {
                    name: 'carrosselIntervalo',
                    label: 'Tempo de cada imagem (seg)',
                    type: 'number',
                    defaultValue: 5,
                    min: 2,
                    max: 30,
                  },
                  {
                    name: 'carrosselAjuste',
                    label: 'Ajuste das imagens',
                    type: 'select',
                    required: true,
                    defaultValue: 'conter',
                    options: [
                      { label: 'Inteira, sem cortes (reduz ou amplia)', value: 'conter' },
                      { label: 'Preencher o espaço (pode cortar as margens)', value: 'preencher' },
                      { label: 'Esticar até caber (pode deformar)', value: 'esticar' },
                    ],
                  },
                ],
              },
            ],
          },
          {
            label: 'Barra de notícias',
            description:
              'Barra por baixo do topo, visível em todas as páginas do site quando ativa, com as notícias a passar da direita para a esquerda. Pára quando o rato ou o teclado está sobre ela e tem um botão de pausa (regra WCAG 2.2.2). Quem tem "reduzir movimento" ligado vê as notícias paradas.',
            fields: [
              {
                name: 'noticiasAtiva',
                label: 'Visível',
                type: 'checkbox',
                defaultValue: false,
              },
              {
                name: 'noticiasLimiteCaracteres',
                label: 'Limite das notícias',
                type: 'number',
                defaultValue: LIMITE_NOTICIAS_DEFEITO,
                min: 50,
                max: 5000,
                admin: {
                  condition: (data) => Boolean(data?.noticiasAtiva),
                  description:
                    'Limite máximo de caracteres permitido em cada notícia. Por defeito: 1 000.',
                },
              },
              // Quais notícias e por que ordem, por língua.
              listaPorLingua({
                name: 'noticias',
                label: 'Notícias',
                labels: { singular: 'Notícia', plural: 'Notícias' },
                type: 'array',
                maxRows: 20,
                admin: { condition: (data) => Boolean(data?.noticiasAtiva) },
                fields: [
                  visivelLinha,
                  {
                    name: 'texto',
                    label: 'Texto',
                    type: 'textarea',
                    required: true,
                    localized: true,
                    admin: {
                      placeholder: 'Ex.: Saiu nova legislação sobre arrendamento',
                      description:
                        'Texto da notícia a passar na barra. O limite de caracteres é definido em "Limite das notícias".',
                    },
                    validate: async (
                      value: unknown,
                      { data, req }: { data: Record<string, unknown>; req?: PayloadRequest },
                    ) => {
                      if (!value || typeof value !== 'string' || !value.trim()) {
                        return 'Introduza o texto da notícia.'
                      }
                      let max =
                        typeof data?.noticiasLimiteCaracteres === 'number' &&
                        data.noticiasLimiteCaracteres > 0
                          ? data.noticiasLimiteCaracteres
                          : undefined
                      if (max === undefined && req?.payload) {
                        try {
                          const atual = await req.payload.findGlobal({
                            slug: 'inicio',
                            depth: 0,
                            overrideAccess: true,
                            req,
                          })
                          if (
                            typeof atual?.noticiasLimiteCaracteres === 'number' &&
                            atual.noticiasLimiteCaracteres > 0
                          ) {
                            max = atual.noticiasLimiteCaracteres
                          }
                        } catch {
                          // fallback se o registo ainda não existir
                        }
                      }
                      max = max ?? LIMITE_NOTICIAS_DEFEITO
                      if (value.length > max) {
                        return `O texto tem ${value.length} caracteres e ultrapassa o limite de ${max} caracteres configurado em "Limite das notícias".`
                      }
                      return true
                    },
                  },
                  {
                    name: 'link', localized: true,
                    label: 'Ligação (opcional)',
                    type: 'text',
                    admin: {
                      description:
                        'Endereço https:// ou caminho do site, como /artigos/nome-do-artigo.',
                    },
                    validate: ligacaoNoticia,
                  },
                ],
              }),
              {
                type: 'row',
                admin: { condition: (data) => Boolean(data?.noticiasAtiva) },
                fields: [
                  {
                    name: 'noticiasCorFundo',
                    label: 'Cor da barra',
                    type: 'text',
                    required: true,
                    defaultValue: '#0d1624',
                    admin: { components: { Field: CAMPO_COR } },
                    validate: corHex,
                  },
                  {
                    name: 'noticiasCorTexto',
                    label: 'Cor do texto',
                    type: 'text',
                    required: true,
                    defaultValue: '#d1d5db',
                    admin: { components: { Field: CAMPO_COR } },
                    validate: (
                      value: unknown,
                      { siblingData }: { siblingData: Record<string, unknown> },
                    ) => {
                      const fmt = corHex(value)
                      if (fmt !== true) return fmt
                      const fundo = siblingData?.noticiasCorFundo
                      if (typeof fundo !== 'string' || !HEX.test(fundo)) return true
                      const r = contrastRatio(value as string, fundo)
                      return r >= AA_TEXT
                        ? true
                        : `Contraste insuficiente com a cor da barra: ${r.toFixed(2)}:1 (mínimo ${AA_TEXT}:1, WCAG AA).`
                    },
                  },
                ],
              },
              {
                name: 'noticiasVelocidade',
                label: 'Velocidade',
                type: 'select',
                required: true,
                defaultValue: 'normal',
                options: [
                  { label: 'Lenta', value: 'lenta' },
                  { label: 'Normal', value: 'normal' },
                  { label: 'Rápida', value: 'rapida' },
                ],
                admin: { condition: (data) => Boolean(data?.noticiasAtiva), width: '33%' },
              },
            ],
          },
          {
            label: 'Faixa de confiança',
            fields: [
              visivelSeccao('confiancaVisivel'),
              {
                name: 'confianca',
                label: 'Números',
                type: 'array',
                maxRows: 4,
                fields: [
                  visivelLinha,
                  {
                    type: 'row',
                    fields: [
                      // Por língua, com cópia do português (pedido de 27-11-2026).
                      copiadoDoPT({ name: 'numero', label: 'Número', type: 'text', required: true }),
                      {
                        name: 'titulo',
                        label: 'Título',
                        type: 'text',
                        required: true,
                        localized: true,
                      },
                      { name: 'detalhe', label: 'Detalhe', type: 'text', localized: true },
                    ],
                  },
                ],
              },
              // Fundo da faixa (pedido de 15-12-2026): as mesmas escolhas do rodapé (cor, fotografia ou o fundo do
              // destaque), com a transparência a deixar ver a cor do Tema por baixo. Vale para todas as línguas.
              {
                name: 'confiancaFundo',
                label: 'Fundo da faixa',
                type: 'group',
                admin: {
                  className: 'wsb-caixa',
                  description:
                    'Por defeito a faixa usa a cor escura do Tema. Os textos da faixa são claros: use cores escuras ou fotografias escuras, e confirme nos modos claro e escuro que se leem bem.',
                },
                fields: [
                  {
                    name: 'tipo',
                    label: 'Fundo da faixa',
                    type: 'radio',
                    defaultValue: 'tema',
                    admin: { layout: 'horizontal' },
                    options: [
                      { label: 'Cor do Tema (como está)', value: 'tema' },
                      { label: 'Outra cor', value: 'cor' },
                      { label: 'Fotografia', value: 'fotografia' },
                      { label: 'Igual ao fundo do destaque', value: 'hero' },
                    ],
                  },
                  {
                    type: 'row',
                    fields: [
                      {
                        name: 'corClaro',
                        label: 'Cor no modo claro',
                        type: 'text',
                        admin: { width: '50%', condition: (_d, s) => s?.tipo === 'cor', components: { Field: CAMPO_COR } },
                        validate: corFaixa,
                      },
                      {
                        name: 'corEscuro',
                        label: 'Cor no modo escuro',
                        type: 'text',
                        admin: { width: '50%', condition: (_d, s) => s?.tipo === 'cor', components: { Field: CAMPO_COR } },
                        validate: corFaixa,
                      },
                    ],
                  },
                  {
                    name: 'fotografia',
                    label: 'Fotografia da faixa',
                    type: 'upload',
                    relationTo: 'media',
                    filterOptions: soImagens,
                    admin: {
                      condition: (_d, s) => s?.tipo === 'fotografia',
                      description: 'Horizontal, preferencialmente com 1600 px ou mais de largura.',
                    },
                  },
                  {
                    name: 'posicao',
                    label: 'Parte da fotografia que fica à vista',
                    type: 'select',
                    defaultValue: 'centro',
                    admin: { condition: (_d, s) => s?.tipo === 'fotografia' },
                    options: [
                      { label: 'Em cima', value: 'topo' },
                      { label: 'Ao centro', value: 'centro' },
                      { label: 'Em baixo', value: 'baixo' },
                    ],
                  },
                  {
                    name: 'transparencia',
                    label: 'Transparência do fundo (%)',
                    type: 'number',
                    defaultValue: 0,
                    min: 0,
                    max: 100,
                    admin: {
                      step: 5,
                      condition: (_d, s) => s?.tipo !== undefined && s?.tipo !== 'tema',
                      components: { Field: CAMPO_PERCENTAGEM },
                      description:
                        '0 mostra a cor ou a fotografia por inteiro; quanto maior o valor, mais se vê a cor do Tema por baixo (100 esconde o fundo escolhido).',
                    },
                  },
                ],
              },
            ],
          },
          {
            label: 'Secção Equipa',
            description:
              'Secção "Os advogados da Escritório Exemplo" da página Início. Cada advogado tem também a sua caixa "Visível" em Menus → Advogados.',
            fields: [visivelSeccao('equipaVisivel')],
          },
          {
            // Pedido de 28-11-2026: distâncias verticais em todos os menus; «Por defeito» = a atual.
            label: 'Distâncias verticais',
            fields: [
              distancias([
                ['topoDoDestaque', 'Topo do destaque para o texto', '96 px; 64 px no telemóvel'],
                ['etiquetaParaTitulo', 'Etiqueta para título', 24],
                ['tituloParaSubtitulo', 'Título para subtítulo', 24],
                ['subtituloParaBotoes', 'Subtítulo para botões', 24],
                ['fimDoDestaque', 'Botões para o fim do destaque', '96 px; 64 px no telemóvel'],
                ['destaqueParaFaixa', 'Destaque para faixa de confiança', 0],
                ['faixaParaEquipa', 'Faixa de confiança para secção Equipa', 64],
                ['equipaTituloParaCartoes', 'Título da Equipa para os advogados', 40],
                ['equipaParaRodape', 'Secção Equipa para rodapé', 64],
              ], undefined, {
                // Pedido de 16-12-2026: as duas distâncias que também podem valer para todas as páginas.
                antes: [distanciaComAlcance('barraParaDestaque', 'Barra de notícias para o início do destaque', 0, 'Início')],
                depois: [
                  distanciaComAlcance('fimParaRodape', 'Fim do destaque (conteúdo) para o rodapé', '48 px; 64 px na página Início', 'Início'),
                ],
              }),
            ],
          },
        ],
      },
    ], { label: 'Editar componentes da página inicial' }),
  ],
}
