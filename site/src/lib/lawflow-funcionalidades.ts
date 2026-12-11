/**
 * Os menus CRM e ERP do back-office (plano CRM/ERP, fase 4). Cada entrada abre o LawFlow
 * na página da funcionalidade, num novo separador e sem novo login:
 * <LAWFLOW_WEB_URL>/abrir/<código>?escritorio=<id>. O LawFlow volta a verificar a conta, o
 * escritório, a funcionalidade e o perfil; a API do LexVision é a barreira.
 *
 * Os códigos são os do catálogo do LexVision (Feature). Um código que o site ainda não
 * conhece não aparece.
 */
export type GrupoLawflow = 'CRM' | 'ERP'

export const FUNCIONALIDADES_LAWFLOW: Record<string, { rotulo: string; icone: string }> = {
  'crm.clients': { rotulo: 'Clientes', icone: 'advogados' },
  'crm.prospects': { rotulo: 'Potenciais Clientes', icone: 'users' },
  'crm.conflicts': { rotulo: 'Conflitos de Interesses', icone: 'areas' },
  'crm.mail': { rotulo: 'Correio e Mensagens', icone: 'pagina-contactos' },
  'crm.portal': { rotulo: 'Portal do Cliente', icone: 'organizacoes' },
  'erp.matters': { rotulo: 'Processos', icone: 'documentos' },
  'erp.tasks': { rotulo: 'Tarefas', icone: 'opcoes-mensais' },
  'erp.deadlines': { rotulo: 'Prazos', icone: 'lawflow-prazos' },
  'erp.calendar': { rotulo: 'Agenda', icone: 'agendamentos' },
  'erp.documents': { rotulo: 'Documentos', icone: 'paginas' },
  'erp.templates': { rotulo: 'Minutas e Modelos', icone: 'rascunhos' },
  'erp.time': { rotulo: 'Registo de Tempo', icone: 'lawflow-tempo' },
  'erp.expenses': { rotulo: 'Despesas', icone: 'lawflow-despesas' },
  'erp.invoice_drafts': { rotulo: 'Faturação', icone: 'cobrancas' },
  'erp.fee_notes': { rotulo: 'Calculadora de Honorários', icone: 'lawflow-calculadora' },
  'erp.reports': { rotulo: 'Relatório de Atividade e Gestão', icone: 'lawflow-relatorios' },
  'erp.compliance': { rotulo: 'Compliance RGPD', icone: 'pagina-politica-de-privacidade' },
  'erp.knowledge': { rotulo: 'Base de Conhecimento', icone: 'artigos' },
  'erp.ai': { rotulo: 'Fornecedores de IA', icone: 'lawflow-ia' },
}

export type EntradaLawflow = {
  slug: string
  rotulo: string
  href: string
  icone: string
  externo: true
}

/** O endereço da entrada no LawFlow. */
export function ligacaoLawflow(webURL: string, codigo: string, escritorio: string): string {
  return `${webURL}/abrir/${encodeURIComponent(codigo)}?escritorio=${encodeURIComponent(escritorio)}`
}

/**
 * Os grupos CRM e ERP da pessoa: só as funcionalidades que o LexVision diz que pode abrir
 * (canOpen) e que o site conhece, por ordem alfabética. Grupos vazios não aparecem.
 */
export function gruposLawflow(
  funcionalidades: { code: string; module: GrupoLawflow; canOpen: boolean }[],
  webURL: string,
  escritorio: string,
): { rotulo: GrupoLawflow; itens: EntradaLawflow[] }[] {
  return (['CRM', 'ERP'] as const)
    .map((grupo) => ({
      rotulo: grupo,
      itens: funcionalidades
        .filter((f) => f.module === grupo && f.canOpen && FUNCIONALIDADES_LAWFLOW[f.code])
        .map((f) => ({
          slug: `lawflow-${f.code.replace('.', '-')}`,
          rotulo: FUNCIONALIDADES_LAWFLOW[f.code].rotulo,
          href: ligacaoLawflow(webURL, f.code, escritorio),
          icone: FUNCIONALIDADES_LAWFLOW[f.code].icone,
          externo: true as const,
        }))
        .sort((a, b) => a.rotulo.localeCompare(b.rotulo, 'pt', { sensitivity: 'base' })),
    }))
    .filter((g) => g.itens.length > 0)
}
