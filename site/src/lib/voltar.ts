/**
 * «‹ Voltar a …» nas páginas abertas a partir de outro menu (BotaoVoltar.tsx):
 * parâmetros a juntar ao endereço da página aberta.
 */
export const voltarPara = (destino: string, de: string) => `voltar=${encodeURIComponent(destino)}&de=${encodeURIComponent(de)}`
