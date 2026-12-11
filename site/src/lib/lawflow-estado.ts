/**
 * Estado da ligação ao LawFlow (plano CRM/ERP, fase 6): o que está configurado neste website,
 * peça a peça, para o painel de Plataforma > Plano e funcionalidades > CRM e ERP (LawFlow) e para
 * o guia docs/LIGAR-NOVO-ESCRITORIO.md. Diz só «sim» ou o que falta (nomes das variáveis),
 * nunca os valores: a chave dos pedidos e os endereços ficam no servidor.
 *
 * A base vem com tudo desligado: sem variáveis LAWFLOW_* nem escritório ligado, o back-office não
 * mostra «Entrar com LawFlow» nem os menus CRM e ERP, e os formulários seguem como antes.
 */
export type ConfigLawflow = {
  authority: string
  clientId: string
  apiURL: string
  webURL: string
  intakeKey: string
}

export type VerificacaoLawflow = {
  chave: 'ligacao' | 'escritorio' | 'login' | 'pedidos'
  rotulo: string
  ok: boolean
  /** O que falta, em palavras ou pelos nomes das variáveis; vazio quando está pronto. */
  falta: string[]
}

export type EstadoLawflow = {
  /** desligado: nada configurado (o estado da base); incompleto: parte; ligado: tudo. */
  estado: 'desligado' | 'incompleto' | 'ligado'
  verificacoes: VerificacaoLawflow[]
}

function faltam(config: ConfigLawflow, campos: Array<[keyof ConfigLawflow, string]>): string[] {
  return campos.filter(([campo]) => !config[campo]).map(([, variavel]) => variavel)
}

export function estadoLawflow(config: ConfigLawflow, escritorio: string | null): EstadoLawflow {
  const ligacao = faltam(config, [
    ['authority', 'LAWFLOW_AUTHORITY'],
    ['clientId', 'LAWFLOW_CLIENT_ID'],
    ['apiURL', 'LAWFLOW_API_URL'],
    ['webURL', 'LAWFLOW_WEB_URL'],
  ])
  const semEscritorio = escritorio ? [] : ['o identificador do escritório, no campo acima']
  const pedidos = faltam(config, [
    ['apiURL', 'LAWFLOW_API_URL'],
    ['intakeKey', 'LAWFLOW_INTAKE_KEY'],
  ])

  const verificacoes: VerificacaoLawflow[] = [
    { chave: 'ligacao', rotulo: 'Ligação ao LawFlow (variáveis do servidor)', ok: ligacao.length === 0, falta: ligacao },
    { chave: 'escritorio', rotulo: 'Escritório no LawFlow', ok: semEscritorio.length === 0, falta: semEscritorio },
    {
      chave: 'login',
      rotulo: '«Entrar com LawFlow» e menus CRM e ERP',
      ok: ligacao.length === 0 && semEscritorio.length === 0,
      falta: [...(ligacao.length ? ['a ligação ao LawFlow'] : []), ...(semEscritorio.length ? ['o escritório'] : [])],
    },
    { chave: 'pedidos', rotulo: 'Pedidos do site como Potenciais Clientes', ok: pedidos.length === 0, falta: pedidos },
  ]

  const configurado = [ligacao.length < 4, Boolean(escritorio), Boolean(config.intakeKey)]
  const estado = verificacoes.every((v) => v.ok) ? 'ligado' : configurado.some(Boolean) ? 'incompleto' : 'desligado'
  return { estado, verificacoes }
}
