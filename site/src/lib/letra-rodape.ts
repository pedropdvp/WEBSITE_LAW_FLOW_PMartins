/**
 * Letra e cores do texto do rodapé (Definições › Rodapé › Letra e cores do texto). Cada parte do rodapé
 * tem a sua fonte e as suas cores (modo claro e modo escuro). O que ficar «Por defeito» não muda:
 * vale o design e o Tema.
 */
import { HEX } from './contrast'
import { FONTES_DESTAQUE } from './letra-destaque'

/** Partes do rodapé com letra e cores próprias (chave = prefixo dos campos e das variáveis CSS). */
export const PARTES_RODAPE = [
  { chave: 'titulos', rotulo: 'Títulos das secções (Chegue até nós, Redes sociais, Site)' },
  { chave: 'contactos', rotulo: 'Moradas, telefones e emails' },
  { chave: 'legal', rotulo: 'Ligações legais (Privacidade, Cookies, Mapa do site)' },
  { chave: 'redes', rotulo: 'Botões das redes sociais' },
  { chave: 'menu', rotulo: 'Menu do rodapé' },
  { chave: 'base', rotulo: 'Linha final (©)' },
] as const

export type ParteRodape = (typeof PARTES_RODAPE)[number]['chave']

type Guardado = Record<string, unknown> | null | undefined

/**
 * Variáveis CSS do <footer>: `--ftr-<parte>-fonte`, `--ftr-<parte>-claro` e `--ftr-<parte>-escuro`.
 * Só entram as escolhas válidas; o CSS cai no aspeto atual para o que faltar.
 */
export function varsLetraRodape(letra: Guardado): Record<string, string> {
  const vars: Record<string, string> = {}
  if (!letra) return vars
  for (const { chave } of PARTES_RODAPE) {
    const fonte = letra[`${chave}Fonte`]
    if (typeof fonte === 'string' && FONTES_DESTAQUE.some((f) => f.value === fonte)) vars[`--ftr-${chave}-fonte`] = `var(--fonte-${fonte})`
    for (const [sufixo, nome] of [['CorClaro', 'claro'], ['CorEscuro', 'escuro']] as const) {
      const cor = letra[`${chave}${sufixo}`]
      if (typeof cor === 'string' && HEX.test(cor)) vars[`--ftr-${chave}-${nome}`] = cor
    }
  }
  return vars
}
