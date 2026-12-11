/**
 * Logotipo do site: um só sítio no back-office, Menus > Início → Cabeçalho
 * (logotipo), com uma versão para o modo claro e outra para o modo escuro.
 * Cada versão é um ficheiro carregado ou um endereço, e pode ser uma imagem
 * (PNG, JPG, WebP ou GIF) ou um vídeo (MP4 ou WebM).
 *
 * Os campos guardam-se com os nomes antigos (logotipoAnimadoClaro e
 * logotipoAnimado), para não mexer na base de dados.
 */

export type FonteLogo = {
  tipo: 'imagem' | 'video'
  url: string
  alt: string
  width?: number
  height?: number
}

export type Logotipos = { claro: FonteLogo | null; escuro: FonteLogo | null }

type DadosInicio = {
  logotipoAnimadoVisivel?: boolean | null
  logotipoAnimado?: unknown
  logotipoAnimadoURL?: string | null
  logotipoAnimadoClaro?: unknown
  logotipoAnimadoClaroURL?: string | null
} | null | undefined

const IMAGEM_POR_EXTENSAO = /\.(gif|png|jpe?g|webp|avif)(?:[?#]|$)/i

function fonte(media: unknown, endereco: string | null | undefined, alt: string): FonteLogo | null {
  if (media && typeof media === 'object') {
    const m = media as { url?: string | null; alt?: string | null; mimeType?: string | null; width?: number | null; height?: number | null }
    if (m.url) {
      return {
        tipo: m.mimeType?.startsWith('video/') ? 'video' : 'imagem',
        url: m.url,
        alt: m.alt || alt,
        width: m.width ?? undefined,
        height: m.height ?? undefined,
      }
    }
  }
  const url = endereco?.trim()
  if (!url) return null
  return { tipo: IMAGEM_POR_EXTENSAO.test(url) ? 'imagem' : 'video', url, alt }
}

/** As duas versões do logotipo (null onde não há ficheiro). "Visível" desligado: nenhuma. */
export function logotipos(inicio: DadosInicio, alt: string): Logotipos {
  if (!inicio || inicio.logotipoAnimadoVisivel === false) return { claro: null, escuro: null }
  return {
    claro: fonte(inicio.logotipoAnimadoClaro, inicio.logotipoAnimadoClaroURL, alt),
    escuro: fonte(inicio.logotipoAnimado, inicio.logotipoAnimadoURL, alt),
  }
}

/** Uma imagem do logotipo (de preferência a do modo claro), para o ícone do separador e a partilha. */
export function imagemDoLogotipo({ claro, escuro }: Logotipos): FonteLogo | null {
  return [claro, escuro].find((f): f is FonteLogo => f?.tipo === 'imagem') ?? null
}

/**
 * Segundo logotipo da barra do topo, ao lado do primeiro (Início → Cabeçalho,
 * pedido de 27-11-2026): só imagens, uma versão por modo. null quando está
 * escondido ou sem ficheiro. `espaco` em px entre os dois (0 = juntos).
 */
export function segundoLogotipo(
  inicio: {
    segundoLogotipoVisivel?: boolean | null
    segundoLogotipoClaro?: unknown
    segundoLogotipoEscuro?: unknown
    logotiposEspaco?: number | null
  } | null | undefined,
): (Logotipos & { espaco: number }) | null {
  if (!inicio || inicio.segundoLogotipoVisivel === false) return null
  const claro = fonte(inicio.segundoLogotipoClaro, null, '')
  const escuro = fonte(inicio.segundoLogotipoEscuro, null, '')
  const soImagem = (f: FonteLogo | null) => (f?.tipo === 'imagem' ? f : null)
  if (!soImagem(claro) && !soImagem(escuro)) return null
  const espaco = Math.min(64, Math.max(0, Number(inicio.logotiposEspaco ?? 0) || 0))
  return { claro: soImagem(claro), escuro: soImagem(escuro), espaco }
}

export type LogotipoRodape = { id: string; nome: string; claro: FonteLogo; escuro: FonteLogo | null; link: string | null }

/**
 * Barra de logotipos do rodapé (Definições › Rodapé, até 6): os
 * visíveis, pela ordem da lista. «Visível» da barra desligado: nenhum. Só a
 * versão do modo escuro: serve nos dois modos. O mesmo ficheiro nos dois modos:
 * sem placa branca no modo escuro.
 */
export function logotiposDoRodape(
  rodape: {
    logotiposVisiveis?: boolean | null
    logotipos?: { id?: string | null; visivel?: boolean | null; nome?: string | null; claro?: unknown; escuro?: unknown; link?: string | null }[] | null
  } | null | undefined,
): LogotipoRodape[] {
  if (!rodape || rodape.logotiposVisiveis === false) return []
  const lista: LogotipoRodape[] = []
  for (const [i, l] of (rodape.logotipos ?? []).entries()) {
    if (l.visivel === false) continue
    const nome = l.nome?.trim() ?? ''
    const claro = fonte(l.claro, null, nome)
    const escuro = fonte(l.escuro, null, nome)
    const principal = claro ?? escuro
    if (!principal || principal.tipo !== 'imagem') continue
    lista.push({
      id: l.id ?? String(i),
      nome,
      claro: { ...principal, alt: nome || principal.alt },
      // Escolhida para o modo escuro, vale como versão do modo escuro, mesmo que seja o mesmo ficheiro
      // do modo claro (pedido de 27-11-2026): assim não leva a placa branca.
      escuro: claro && escuro && escuro.tipo === 'imagem' ? { ...escuro, alt: nome || escuro.alt } : null,
      link: l.link?.trim() || null,
    })
  }
  return lista
}
