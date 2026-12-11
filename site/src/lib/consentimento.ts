/**
 * O texto do consentimento RGPD dos formulários, numa só fonte: o formulário mostra-o
 * e o servidor envia-o, tal como foi mostrado, para o LawFlow (Site → CRM, fase 5),
 * onde fica registado com o pedido.
 */
export const CONSENTIMENTO_CONTACTO = 'Aceito que a Escritório Exemplo trate os dados deste formulário para responder ao meu pedido'
export const CONSENTIMENTO_AGENDAMENTO = 'Aceito que a Escritório Exemplo trate os meus dados para marcar e gerir a consulta'

/** A frase completa, como aparece ao lado da caixa (com ou sem a ligação à Política de Privacidade). */
export function textoConsentimento(base: string, comPolitica: boolean, ligacao = ', nos termos da ', politica = 'Política de Privacidade'): string {
  return comPolitica ? `${base}${ligacao}${politica}.` : `${base}.`
}
