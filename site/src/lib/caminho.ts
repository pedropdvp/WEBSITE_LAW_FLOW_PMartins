/** Só caminhos do próprio site (nada de //outro-site, https://... nem barras invertidas). */
export function caminhoSeguro(valor: string | null | undefined): string {
  return valor && valor.startsWith('/') && !valor.startsWith('//') && !valor.includes('\\') ? valor : '/'
}
