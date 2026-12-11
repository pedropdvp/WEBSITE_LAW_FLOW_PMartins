'use client'

import Link from '@/components/site/Link'
import React, { startTransition, useActionState, useEffect, useId, useRef, useState } from 'react'

import { PERIODOS } from '@/lib/agendamentos'
import type { CampoPreAgendamento, EstadoPreAgendamento } from '@/lib/pre-agendamento'
import { CAMPOS_GUARDADOS, CHAVE_RASCUNHO, criarRascunho, lerRascunho, type Rascunho } from '@/lib/rascunho-agendamento'

import { advogadosDaArea, type AreaAssistente, type OpcaoAtendimento, PerguntasAssistente, type RespostasAssistente } from './AssistenteAdvogado'
import { useFmt, useTextos } from '@/components/site/Lingua'

type Acao = (anterior: EstadoPreAgendamento, form: FormData) => Promise<EstadoPreAgendamento>

/** Ordem dos campos no ecrã: o foco vai para o primeiro com erro. */
const ORDEM: CampoPreAgendamento[] = [
  'area', 'emNomeDe', 'atendimento', 'advogado', 'dataPreferida', 'periodo',
  'nome', 'email', 'telefone', 'nif', 'empresa', 'assunto', 'contraparte', 'consentimento',
]
const PERGUNTA_DO_CAMPO: Partial<Record<CampoPreAgendamento, keyof RespostasAssistente>> = { area: 'assunto', emNomeDe: 'quem', atendimento: 'onde' }

/** Amanhã (AAAA-MM-DD) no fuso do navegador: o mínimo do campo de data. */
const amanha = () => {
  const d = new Date()
  d.setDate(d.getDate() + 1)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/** localStorage pode falhar (modo privado, bloqueado): o formulário funciona na mesma, sem rascunho. */
const armazem = {
  ler: () => {
    try {
      return window.localStorage.getItem(CHAVE_RASCUNHO)
    } catch {
      return null
    }
  },
  gravar: (v: string | null) => {
    try {
      if (v) window.localStorage.setItem(CHAVE_RASCUNHO, v)
      else window.localStorage.removeItem(CHAVE_RASCUNHO)
    } catch {
      /* sem rascunho */
    }
  },
}

/**
 * Pré-agendamento: primeiro as três perguntas do Assistente (já respondidas,
 * se a pessoa vem do Assistente), depois as preferências (advogado, dia e
 * período) e os dados de contacto. O escritório contacta a pessoa para
 * combinar a data e a hora.
 */
export function PreAgendamento({
  acao,
  areas,
  atendimento,
  iniciais,
  privacidade,
}: {
  acao: Acao
  areas: AreaAssistente[]
  atendimento: OpcaoAtendimento[]
  iniciais: RespostasAssistente
  privacidade?: string | null
}) {
  const t = useTextos()
  const f = useFmt()
  const id = useId()
  const [estado, enviar, aEnviar] = useActionState(acao, { estado: 'inicio' })
  const [respostas, setRespostas] = useState<RespostasAssistente>(iniciais)
  const [advogado, setAdvogado] = useState<string>('')
  const [periodo, setPeriodo] = useState<string>('indiferente')
  const form = useRef<HTMLFormElement>(null)
  const aviso = useRef<HTMLParagraphElement>(null)
  const hora = useRef<HTMLInputElement>(null)
  // Uma chave por pedido (Idempotency-Key no LawFlow): um segundo clique não duplica; depois de enviado, outra.
  const pedido = useRef<string | null>(null)
  const confirmacao = useRef<HTMLDivElement>(null)
  // Rascunho guardado neste navegador (lib/rascunho-agendamento.ts): repõe-se uma vez, ao abrir.
  const [guardado, setGuardado] = useState<Rascunho['campos']>({})
  const [reposto, setReposto] = useState(false)
  const pronto = useRef(false)

  useEffect(() => {
    // Hora a que a página abriu no navegador (armadilha para robôs, validada no servidor).
    if (hora.current) hora.current.value = String(Date.now())
    const r = lerRascunho(armazem.ler())
    /* eslint-disable react-hooks/set-state-in-effect -- o localStorage só existe no navegador, depois da hidratação */
    if (r) {
      // As respostas que chegam do Assistente (no endereço) valem mais do que as guardadas.
      const doEndereco = Boolean(iniciais.assunto || iniciais.quem || iniciais.onde)
      const validas: RespostasAssistente = {
        assunto: areas.some((a) => String(a.id) === r.respostas.assunto) ? (r.respostas.assunto ?? null) : null,
        quem: r.respostas.quem === 'particular' || r.respostas.quem === 'empresa' ? r.respostas.quem : null,
        onde: atendimento.some((o) => o.valor === r.respostas.onde) ? (r.respostas.onde ?? null) : null,
      }
      if (!doEndereco) setRespostas(validas)
      const areaFinal = areas.find((a) => String(a.id) === (doEndereco ? iniciais.assunto : validas.assunto))
      if (areaFinal?.advogados.some((p) => String(p.id) === r.advogado)) setAdvogado(r.advogado)
      setPeriodo(r.periodo)
      setGuardado(r.campos)
      setReposto(true)
    }
    /* eslint-enable react-hooks/set-state-in-effect */
    // eslint-disable-next-line react-hooks/exhaustive-deps -- só ao abrir a página
  }, [])

  const gravarRascunho = () => {
    if (!pronto.current || !form.current) return
    const f = new FormData(form.current)
    const campos: Rascunho['campos'] = { ...guardado }
    for (const c of CAMPOS_GUARDADOS) {
      const v = f.get(c)
      if (typeof v === 'string') campos[c] = v
    }
    armazem.gravar(criarRascunho({ respostas, advogado, periodo, campos }))
  }

  useEffect(() => {
    // A primeira passagem é a abertura da página: não grava (nem apaga) nada.
    if (!pronto.current) {
      pronto.current = true
      return
    }
    gravarRascunho()
  }, [respostas, advogado, periodo]) // eslint-disable-line react-hooks/exhaustive-deps

  const apagarRascunho = () => {
    armazem.gravar(null)
    setGuardado({})
    setReposto(false)
    setRespostas({ assunto: null, quem: null, onde: null })
    setAdvogado('')
    setPeriodo('indiferente')
    form.current?.reset()
  }

  const area = areas.find((a) => String(a.id) === respostas.assunto) ?? null
  const local = atendimento.find((o) => o.valor === respostas.onde) ?? null
  const respondeu = Boolean(area && respostas.quem && local)
  const advogados = advogadosDaArea(area, local)
  const erros = estado.estado === 'erro' ? (estado.erros ?? {}) : {}

  // Outra área: o advogado escolhido deixa de valer se não for desta área.
  const mudarRespostas = (r: RespostasAssistente) => {
    setRespostas(r)
    const nova = areas.find((a) => String(a.id) === r.assunto)
    if (!nova?.advogados.some((p) => String(p.id) === advogado)) setAdvogado('')
  }

  useEffect(() => {
    if (estado.estado === 'ok') {
      armazem.gravar(null)
      confirmacao.current?.focus()
    }
    else if (estado.estado === 'erro') {
      const primeiro = ORDEM.find((c) => estado.erros?.[c])
      const pergunta = primeiro && PERGUNTA_DO_CAMPO[primeiro]
      const alvo = pergunta
        ? form.current?.querySelector<HTMLElement>(`[data-pergunta="${pergunta}"] button`)
        : primeiro
          ? form.current?.querySelector<HTMLElement>(`[name="${primeiro}"], [data-campo="${primeiro}"] button`)
          : null
      ;(alvo ?? aviso.current)?.focus()
    }
  }, [estado])

  if (estado.estado === 'ok') {
    return (
      <div ref={confirmacao} tabIndex={-1} className="pre-agendamento-ok" role="status">
        <span className="kicker">{t.agendamento.enviadoKicker}</span>
        <h2 className="h3">{t.agendamento.enviadoTitulo}</h2>
        <p>{estado.mensagem}</p>
        <p className="small">{t.agendamento.enviadoContactos}</p>
        <div className="assistente-acoes">
          <Link className="btn btn-secondary" data-botao="agendamento-contactos" href="/contactos">
            {t.agendamento.contactos}
          </Link>
          <Link className="link" href="/">
            {t.comum.voltarInicioSeta}
          </Link>
        </div>
      </div>
    )
  }

  const campo = (nome: CampoPreAgendamento) => ({
    id: `${id}-${nome}`,
    name: nome,
    ...((CAMPOS_GUARDADOS as readonly string[]).includes(nome) ? { defaultValue: guardado[nome as keyof Rascunho['campos']] ?? '' } : {}),
    'aria-invalid': erros[nome] ? true : undefined,
    'aria-describedby': erros[nome] ? `${id}-${nome}-erro` : undefined,
  })
  const erro = (nome: CampoPreAgendamento) =>
    erros[nome] ? (
      <p className="campo-erro" id={`${id}-${nome}-erro`}>
        {erros[nome]}
      </p>
    ) : null

  return (
    <form
      ref={form}
      action={enviar}
      onSubmit={(e) => {
        e.preventDefault()
        const dados = new FormData(e.currentTarget)
        pedido.current ??= globalThis.crypto?.randomUUID?.() ?? null
        if (pedido.current) dados.set('pedido', pedido.current)
        startTransition(() => enviar(dados))
      }}
      onChange={gravarRascunho}
      className="form-contacto pre-agendamento"
      noValidate
    >
      <input ref={hora} type="hidden" name="t" defaultValue="" />
      <div className="armadilha" aria-hidden="true">
        <label htmlFor={`${id}-website`}>{t.formulario.naoPreencher}</label>
        <input id={`${id}-website`} name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <input type="hidden" name="area" value={respostas.assunto ?? ''} />
      <input type="hidden" name="emNomeDe" value={respostas.quem ?? ''} />
      <input type="hidden" name="atendimento" value={respostas.onde ?? ''} />
      <input type="hidden" name="advogado" value={advogado} />
      <input type="hidden" name="periodo" value={periodo} />

      <fieldset className="pre-agendamento-passo">
        <legend className="h4">{t.agendamento.passo1}</legend>
        <p className="small">{t.agendamento.passo1Texto}</p>
        <PerguntasAssistente
          areas={areas}
          atendimento={atendimento}
          respostas={respostas}
          mudar={mudarRespostas}
          erros={{ assunto: erros.area, quem: erros.emNomeDe, onde: erros.atendimento }}
        />
      </fieldset>

      {!respondeu ? (
        <p className="small pre-agendamento-falta">{t.agendamento.responderTres}</p>
      ) : (
        <>
          <fieldset className="pre-agendamento-passo" key={reposto ? 'reposto-2' : 'novo-2'}>
            <legend className="h4">{t.agendamento.passo2}</legend>
            {advogados.length > 0 && (
              <div className="assistente-q" role="group" aria-labelledby={`${id}-adv`} data-campo="advogado">
                <span className="assistente-titulo" id={`${id}-adv`}>
                  {t.agendamento.advogado}
                </span>
                <div className="assistente-opcoes">
                  <button type="button" aria-pressed={advogado === ''} onClick={() => setAdvogado('')}>
                    {t.agendamento.semPreferencia}
                  </button>
                  {advogados.map((p) => (
                    <button key={p.id} type="button" aria-pressed={advogado === String(p.id)} onClick={() => setAdvogado(String(p.id))}>
                      {p.nome}
                    </button>
                  ))}
                </div>
                {erro('advogado')}
              </div>
            )}
            <div className="campos-2">
              <div className="campo">
                <label htmlFor={`${id}-dataPreferida`}>{t.agendamento.diaPreferido}</label>
                {/* O mínimo (amanhã) calcula-se no navegador, no fuso de quem preenche. */}
                <input {...campo('dataPreferida')} ref={(el) => void (el && !el.min && (el.min = amanha()))} className="input" type="date" />
                {erro('dataPreferida')}
              </div>
              <div className="assistente-q" role="group" aria-labelledby={`${id}-per`} data-campo="periodo">
                <span className="assistente-titulo" id={`${id}-per`}>
                  {t.agendamento.periodo}
                </span>
                <div className="assistente-opcoes">
                  {PERIODOS.map((o) => (
                    <button key={o.value} type="button" aria-pressed={periodo === o.value} onClick={() => setPeriodo(o.value)}>
                      {o.value === 'manha' ? t.agendamento.manha : o.value === 'tarde' ? t.agendamento.tarde : t.agendamento.semPreferencia}
                    </button>
                  ))}
                </div>
                {erro('periodo')}
              </div>
            </div>
            <p className="small">{t.agendamento.dataConfirma}</p>
          </fieldset>

          <fieldset className="pre-agendamento-passo" key={reposto ? 'reposto-3' : 'novo-3'}>
            <legend className="h4">{t.agendamento.passo3}</legend>
            <div className="campo">
              <label htmlFor={`${id}-nome`}>{t.formulario.nomeCompleto}</label>
              <input {...campo('nome')} className="input" type="text" autoComplete="name" required maxLength={120} />
              {erro('nome')}
            </div>
            <div className="campos-2">
              <div className="campo">
                <label htmlFor={`${id}-email`}>{t.formulario.email}</label>
                <input {...campo('email')} className="input" type="email" autoComplete="email" inputMode="email" required maxLength={200} />
                {erro('email')}
              </div>
              <div className="campo">
                <label htmlFor={`${id}-telefone`}>{t.formulario.telefone}</label>
                <input {...campo('telefone')} className="input" type="tel" autoComplete="tel" inputMode="tel" placeholder="+351 912 345 678" required maxLength={25} />
                {erro('telefone')}
              </div>
            </div>
            <div className="campos-2">
              {respostas.quem === 'empresa' && (
                <div className="campo">
                  <label htmlFor={`${id}-empresa`}>{t.agendamento.empresa}</label>
                  <input {...campo('empresa')} className="input" type="text" autoComplete="organization" maxLength={200} />
                  {erro('empresa')}
                </div>
              )}
              <div className="campo">
                <label htmlFor={`${id}-nif`}>{t.agendamento.nif}</label>
                <input {...campo('nif')} className="input" type="text" inputMode="numeric" maxLength={9} />
                <span className="small">{t.agendamento.nifAjuda}</span>
                {erro('nif')}
              </div>
            </div>
            <div className="campo">
              <label htmlFor={`${id}-assunto`}>{t.agendamento.descricaoBreve}</label>
              <textarea {...campo('assunto')} className="input" rows={4} maxLength={500} />
              <span className="small">{t.agendamento.descricaoAjuda}</span>
              {erro('assunto')}
            </div>
            <div className="campo">
              <label htmlFor={`${id}-contraparte`}>{t.agendamento.contraparte}</label>
              <input {...campo('contraparte')} className="input" type="text" autoComplete="off" maxLength={200} />
              <span className="small">{t.agendamento.contraparteAjuda}</span>
              {erro('contraparte')}
            </div>
            <div className="campo campo-check">
              <input {...campo('consentimento')} type="checkbox" value="sim" required />
              <label htmlFor={`${id}-consentimento`}>
                {f(t.agendamento.consentimento)}
                {privacidade ? (
                  <>
                    {t.formulario.consentimentoLigacao}<Link href={privacidade}>{t.formulario.politicaPrivacidade}</Link>
                  </>
                ) : null}
                .
              </label>
              {erro('consentimento')}
            </div>
            <p className="small pre-agendamento-rascunho">
              {reposto ? t.agendamento.reposto : ''}
              {t.agendamento.guardado} {t.agendamento.naoGuardados}{' '}
              <button type="button" onClick={apagarRascunho}>
                {t.agendamento.apagarGuardado}
              </button>
            </p>
          </fieldset>
        </>
      )}

      <div className="form-acoes">
        {respondeu && (
          <button type="submit" className="btn btn-primary" data-botao="agendamento-enviar" disabled={aEnviar}>
            {aEnviar ? t.formulario.aEnviar : t.agendamento.pedir}
          </button>
        )}
        <p
          ref={aviso}
          tabIndex={-1}
          role={estado.estado === 'erro' ? 'alert' : 'status'}
          className={estado.estado === 'erro' ? 'form-aviso erro' : 'form-aviso'}
        >
          {estado.estado === 'erro' ? estado.mensagem : ''}
        </p>
      </div>
    </form>
  )
}
