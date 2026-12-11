/**
 * Cores iniciais do site (Definições > Tema), guardadas para se poder sempre
 * voltar a este estado com o botão "Repor as cores iniciais". São as cores do
 * design system (design-system/tokens.json) que estavam gravadas a 30-10-2026.
 * Não alterar: são a referência. Para mudar as cores do site, use o Tema.
 */
export const CORES_INICIAIS = {
  claro: {
    fundo: '#f8f9fa',
    superficie: '#ffffff',
    texto: '#162238',
    textoCorpo: '#4a5568',
    botao: '#202d4b',
    textoBotao: '#ffffff',
    kicker: '#5a4316',
  },
  escuro: {
    fundo: '#0d1624',
    superficie: '#141d32',
    texto: '#f0f1f2',
    textoCorpo: '#c5cad6',
    botao: '#b9c6ec',
    textoBotao: '#0a1835',
    kicker: '#c4a66e',
  },
} as const
