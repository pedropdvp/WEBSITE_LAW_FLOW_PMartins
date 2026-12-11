/** Textos fixos do site no servidor (lib/site-data.ts) e fmt com {escritorio} já preenchido. */
import { fmt } from '@/i18n/site'

import { getNomeEscritorio } from './site-data'

export { getNomeEscritorio, getTextos } from './site-data'

export async function comEscritorio(texto: string, vars: Record<string, string | number | null | undefined> = {}) {
  return fmt(texto, { escritorio: await getNomeEscritorio(), ...vars })
}
