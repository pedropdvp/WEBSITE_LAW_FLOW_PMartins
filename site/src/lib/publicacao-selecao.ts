/**
 * Textos e consultas das ações "Publicar" e "Despublicar" das listas do
 * back-office (components/admin/PublicacaoSelecao.tsx).
 */

export type Acao = 'publicar' | 'despublicar'
export type RegistoSelecionado = { id: number | string; nome: string; estado: 'publicado' | 'rascunho' }

/** `where` da API REST do Payload em parâmetros de URL: where[id][in][0]=1&… */
export function consultaWhere(where: unknown, prefixo = 'where'): string {
  if (where === null || where === undefined) return ''
  if (typeof where !== 'object') return `${encodeURIComponent(prefixo)}=${encodeURIComponent(String(where))}`
  const partes = Array.isArray(where)
    ? where.map((v, i) => consultaWhere(v, `${prefixo}[${i}]`))
    : Object.entries(where as Record<string, unknown>).map(([k, v]) => consultaWhere(v, `${prefixo}[${k}]`))
  return partes.filter(Boolean).join('&')
}

const aspas = (n: string) => `«${n}»`
const enumerar = (nomes: string[]) =>
  nomes.length <= 1 ? nomes.join('') : `${nomes.slice(0, -1).join(', ')} e ${nomes[nomes.length - 1]}`

/**
 * A pergunta da janela de confirmação, com o nome de cada registo:
 * "Despublicar / tornar invisível o registo «Ana Ferreira»?".
 */
export function frasePublicacao(acao: Acao, registos: RegistoSelecionado[]): { pergunta: string; lista: string[]; nota: string } {
  const publicar = acao === 'publicar'
  if (registos.length === 0) return { pergunta: 'Não foi possível ler os registos selecionados.', lista: [], nota: '' }

  const alvo = registos.filter((r) => (publicar ? r.estado !== 'publicado' : r.estado === 'publicado'))
  const ja = registos.filter((r) => !alvo.includes(r)).map((r) => aspas(r.nome))
  const estadoJa = publicar ? 'publicado' : 'despublicado'
  const notaJa =
    ja.length === 0 ? '' : ja.length === 1 ? `${ja[0]} já está ${estadoJa}.` : `Já estão ${estadoJa}s: ${enumerar(ja)}.`

  if (alvo.length === 0) {
    return {
      pergunta:
        ja.length === 1
          ? `O registo ${ja[0]} já está ${estadoJa}; não há nada para ${acao}.`
          : `Os registos selecionados já estão ${estadoJa}s; não há nada para ${acao}.`,
      lista: [],
      nota: '',
    }
  }

  const efeito = publicar
    ? 'Passa a aparecer no site com o conteúdo mais recente (se a opção «Visível» estiver ligada).'
    : 'Deixa de aparecer no site; continua guardado no back-office e pode voltar a ser publicado.'
  const nota = [efeito, notaJa].filter(Boolean).join(' ')

  if (alvo.length === 1) {
    const nome = aspas(alvo[0].nome)
    return {
      pergunta: publicar ? `Publicar / tornar visível o registo ${nome}?` : `Despublicar / tornar invisível o registo ${nome}?`,
      lista: [],
      nota,
    }
  }
  return {
    pergunta: publicar
      ? `Publicar / tornar visíveis os ${alvo.length} registos selecionados?`
      : `Despublicar / tornar invisíveis os ${alvo.length} registos selecionados?`,
    lista: alvo.map((r) => r.nome),
    nota,
  }
}
