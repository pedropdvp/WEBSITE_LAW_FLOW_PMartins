'use client'

import Link from '@/components/site/Link'
import React, { useId, useState } from 'react'
import { useTextos } from '@/components/site/Lingua'

export type AreaAssistente = {
  id: number | string
  nome: string
  curto: string
  slug: string
  advogados: { id: number | string; nome: string; slug: string; cargo: string | null; escritorios: (number | string)[] }[]
}
/** Onde prefere ser atendido: o endereço (slug) de um escritório, ou "video". */
export type OpcaoAtendimento = { valor: string; rotulo: string; escritorio: number | string | null }
export type RespostasAssistente = { assunto: string | null; quem: string | null; onde: string | null }

export const OPCOES_QUEM = [
  { valor: 'particular', rotulo: 'Particular' },
  { valor: 'empresa', rotulo: 'Empresa' },
] as const

/** Advogados da área, primeiro os do escritório escolhido. */
export function advogadosDaArea(area: AreaAssistente | null, local: OpcaoAtendimento | null) {
  if (!area) return []
  const aqui = (p: AreaAssistente['advogados'][number]) => Number(local?.escritorio != null && p.escritorios.includes(local.escritorio))
  return [...area.advogados].sort((x, y) => aqui(y) - aqui(x))
}

/** As três perguntas do Assistente, em botões grandes. Usadas aqui e no pré-agendamento. */
export function PerguntasAssistente({
  areas,
  atendimento,
  respostas,
  mudar,
  erros,
}: {
  areas: AreaAssistente[]
  atendimento: OpcaoAtendimento[]
  respostas: RespostasAssistente
  mudar: (r: RespostasAssistente) => void
  erros?: Partial<Record<keyof RespostasAssistente, string>>
}) {
  const t = useTextos()
  const id = useId()
  const perguntas: { chave: keyof RespostasAssistente; titulo: string; opcoes: readonly { valor: string; rotulo: string }[] }[] = [
    { chave: 'assunto', titulo: t.assistente.pergunta1, opcoes: areas.map((a) => ({ valor: String(a.id), rotulo: a.curto })) },
    { chave: 'quem', titulo: t.assistente.pergunta2, opcoes: OPCOES_QUEM.map((o) => ({ valor: o.valor, rotulo: o.valor === 'empresa' ? t.assistente.empresa : t.assistente.particular })) },
    { chave: 'onde', titulo: t.assistente.pergunta3, opcoes: atendimento.map((o) => ({ valor: o.valor, rotulo: o.rotulo })) },
  ]
  return (
    <>
      {perguntas.map((q) => {
        const valor = respostas[q.chave]
        const erro = erros?.[q.chave]
        return (
          <div
            key={q.chave}
            className="assistente-q"
            role="group"
            aria-labelledby={`${id}-${q.chave}`}
            aria-describedby={erro ? `${id}-${q.chave}-erro` : undefined}
            data-pergunta={q.chave}
          >
            <span className="assistente-titulo" id={`${id}-${q.chave}`}>
              {q.titulo}
            </span>
            <div className="assistente-opcoes">
              {q.opcoes.map((o) => (
                <button
                  key={o.valor}
                  type="button"
                  aria-pressed={valor === o.valor}
                  onClick={() => mudar({ ...respostas, [q.chave]: valor === o.valor ? null : o.valor })}
                >
                  {o.rotulo}
                </button>
              ))}
            </div>
            {erro && (
              <p className="campo-erro" id={`${id}-${q.chave}-erro`}>
                {erro}
              </p>
            )}
          </div>
        )
      })}
    </>
  )
}

/** Endereço do agendamento com as respostas já dadas, para não as repetir. */
export function linkAgendamento(base: string, area: AreaAssistente, quem: string, onde: string) {
  const q = new URLSearchParams({ area: area.slug, 'em-nome-de': quem, atendimento: onde })
  return `${base}?${q.toString()}`
}

/**
 * Assistente "Encontre o advogado certo" (protótipo): três perguntas em botões
 * grandes (assunto, em nome de quem, onde prefere ser atendido) e uma sugestão
 * com a área, os advogados responsáveis (primeiro os do escritório escolhido),
 * Marcar consulta e a página da área. As áreas, os advogados e os escritórios
 * vêm do back-office. Nada é enviado daqui: com o Agendamento ligado, «Marcar
 * consulta» leva as respostas para o pré-agendamento.
 */
export function AssistenteAdvogado({
  areas,
  atendimento,
  marcar,
  agendamento,
}: {
  areas: AreaAssistente[]
  atendimento: OpcaoAtendimento[]
  marcar?: { rotulo: string; link: string } | null
  /** Endereço da página Agendamento, quando está no site. */
  agendamento?: string | null
}) {
  const t = useTextos()
  const id = useId()
  const [respostas, setRespostas] = useState<RespostasAssistente>({ assunto: null, quem: null, onde: null })
  const { assunto, quem, onde } = respostas

  const area = areas.find((a) => String(a.id) === assunto) ?? null
  const local = atendimento.find((o) => o.valor === onde) ?? null
  const completo = Boolean(area && quem && local)
  const advogados = advogadosDaArea(area, local)
  const botao =
    area && quem && local && agendamento
      ? { rotulo: t.assistente.marcarConsulta, link: linkAgendamento(agendamento, area, quem, local.valor) }
      : (marcar ?? null)

  return (
    <aside className="assistente" aria-labelledby={`${id}-titulo`}>
      <span className="kicker">{t.assistente.kicker}</span>
      <h2 className="h4" id={`${id}-titulo`}>
        {t.assistente.titulo}
      </h2>
      <p className="small">
        {t.assistente.responda}{' '}
        {agendamento ? t.assistente.comAgendamento : t.assistente.semAgendamento}
      </p>

      <PerguntasAssistente areas={areas} atendimento={atendimento} respostas={respostas} mudar={setRespostas} />

      <div className="assistente-resultado" aria-live="polite">
        {completo && area && local && (
          <div className="assistente-sugestao">
            <span className="kicker">{t.assistente.sugestao}</span>
            <p>
              <strong>{area.nome}</strong>, {quem === 'empresa' ? t.assistente.paraEmpresa : t.assistente.aTituloParticular}, {local.rotulo.charAt(0).toLowerCase() + local.rotulo.slice(1)}.
            </p>
            {advogados.length > 0 && (
              <ul className="assistente-advogados" aria-label={t.assistente.advogadosDaArea}>
                {advogados.map((p) => (
                  <li key={p.slug}>
                    <Link href={`/equipa/${p.slug}`}>{p.nome}</Link>
                    {p.cargo && <span className="small"> · {p.cargo}</span>}
                  </li>
                ))}
              </ul>
            )}
            <div className="assistente-acoes">
              {botao && (
                <Link className="btn btn-primary" data-botao="assistente-marcar" href={botao.link}>
                  {botao.rotulo}
                </Link>
              )}
              <Link className="link" href={`/areas-de-pratica/${area.slug}`}>
                {t.assistente.verArea}
              </Link>
            </div>
          </div>
        )}
      </div>
    </aside>
  )
}
