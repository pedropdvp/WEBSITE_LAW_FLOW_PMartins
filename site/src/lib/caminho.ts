/**
 * Só caminhos do próprio site: nada de //outro-site, https://..., barras
 * invertidas nem caracteres de controlo (o navegador remove tabs e mudanças de
 * linha, e «/\t/outro-site» passaria a «//outro-site»).
 */
export function ehCaminhoInterno(valor: string | null | undefined): valor is string {
  return Boolean(valor) && valor!.startsWith('/') && !valor!.startsWith('//') && !valor!.includes('\\') && !/[\u0000-\u001F\u007F]/.test(valor!)
}

export function caminhoSeguro(valor: string | null | undefined): string {
  return ehCaminhoInterno(valor) ? valor : '/'
}
