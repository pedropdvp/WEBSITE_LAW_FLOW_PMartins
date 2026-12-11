'use client'

import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import React, { useMemo, useState } from 'react'

export type PessoaFiltro = { id: number | string; nome: string; perfil: string }

const PERFIS = [
  { value: 'socio', label: 'Sócios' },
  { value: 'advogado', label: 'Advogados' },
  { value: 'assistente', label: 'Assistentes' },
]

const CHAVE =
  /^where\[and\]\[\d+\]\[(responsavel|inicio)\]\[(equals|in|greater_than_equal|less_than)\](?:\[\d+\])?$/

const hoje = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
const diaLocal = (iso: string, menosUm = false) => {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  if (menosUm) d.setDate(d.getDate() - 1)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
const inicioDoDia = (dia: string, seguinte = false) => {
  const d = new Date(`${dia}T00:00:00`)
  if (seguinte) d.setDate(d.getDate() + 1)
  return d.toISOString()
}

/** Lê do endereço os filtros aplicados por esta barra (a lista do Payload usa o mesmo "where"). */
function lerFiltros(params: URLSearchParams, pessoas: PessoaFiltro[]) {
  let pessoa = ''
  let perfil = ''
  let de = ''
  let ate = ''
  const ids: string[] = []
  params.forEach((valor, chave) => {
    const m = CHAVE.exec(chave)
    if (!m) return
    if (m[1] === 'responsavel' && m[2] === 'equals') pessoa = valor
    if (m[1] === 'responsavel' && m[2] === 'in') ids.push(valor)
    if (m[1] === 'inicio' && m[2] === 'greater_than_equal') de = diaLocal(valor)
    if (m[1] === 'inicio' && m[2] === 'less_than') ate = diaLocal(valor, true)
  })
  if (ids.length) perfil = pessoas.find((p) => String(p.id) === ids[0])?.perfil ?? ''
  return { pessoa, perfil, de, ate }
}

/**
 * Filtros de Menus > Agendamentos. Sócio: perfil da conta (tipo de login),
 * pessoa e datas, mais a cópia de segurança dos agendamentos passados.
 * Advogado e Assistente: datas (a lista já só mostra os seus).
 */
export function FiltrosAgendamentos({
  socio,
  pessoas,
  api,
  parte,
}: {
  socio: boolean
  pessoas: PessoaFiltro[]
  api: string
  /** «filtros»: só os filtros (dentro do retângulo «Registos»); «copia»: só a cópia de segurança. */
  parte?: 'filtros' | 'copia'
}) {
  const router = useRouter()
  const pathname = usePathname()
  const params = useSearchParams()
  const atuais = useMemo(
    () => lerFiltros(new URLSearchParams(params.toString()), pessoas),
    [params, pessoas],
  )
  const [perfil, setPerfil] = useState(atuais.perfil)
  const [pessoa, setPessoa] = useState(atuais.pessoa)
  const [de, setDe] = useState(atuais.de)
  const [ate, setAte] = useState(atuais.ate)
  const [copiaDe, setCopiaDe] = useState(`${new Date().getFullYear()}-01-01`)
  const [copiaAte, setCopiaAte] = useState(hoje())

  const pessoasDoPerfil = perfil ? pessoas.filter((p) => p.perfil === perfil) : pessoas
  const datasInvalidas = Boolean(de && ate && de > ate)
  const copiaInvalida = !copiaDe || !copiaAte || copiaDe > copiaAte

  const aplicar = (filtros: { perfil: string; pessoa: string; de: string; ate: string }) => {
    const p = new URLSearchParams()
    // Mantém a ordenação e o número por página; os outros filtros são substituídos por estes.
    for (const chave of ['sort', 'limit', 'locale']) {
      const v = params.get(chave)
      if (v) p.set(chave, v)
    }
    let i = 0
    if (filtros.pessoa) p.set(`where[and][${i++}][responsavel][equals]`, filtros.pessoa)
    else if (filtros.perfil) {
      const ids = pessoas.filter((x) => x.perfil === filtros.perfil).map((x) => String(x.id))
      // Sem contas com esse perfil: um id impossível, para a lista vir vazia.
      ;(ids.length ? ids : ['0']).forEach((id, j) =>
        p.set(`where[and][${i}][responsavel][in][${j}]`, id),
      )
      i++
    }
    if (filtros.de) p.set(`where[and][${i++}][inicio][greater_than_equal]`, inicioDoDia(filtros.de))
    if (filtros.ate) p.set(`where[and][${i++}][inicio][less_than]`, inicioDoDia(filtros.ate, true))
    router.push(p.toString() ? `${pathname}?${p.toString()}` : pathname)
  }

  const limpar = () => {
    setPerfil('')
    setPessoa('')
    setDe('')
    setAte('')
    aplicar({ perfil: '', pessoa: '', de: '', ate: '' })
  }

  const copia = (formato: 'csv' | 'json') =>
    `${api}/agendamentos/copia?de=${copiaDe}&ate=${copiaAte}&formato=${formato}`

  return (
    <div className="wsb-agendamentos-filtros">
      {parte !== 'copia' && (
        <form
          aria-label="Filtrar agendamentos"
          onSubmit={(e) => {
            e.preventDefault()
            if (!datasInvalidas) aplicar({ perfil, pessoa, de, ate })
          }}
        >
          {/* Retângulo «Filtros», com o título na linha de cima, como a cópia de segurança (pedido de 11-11-2026). */}
          <fieldset className="wsb-filtros">
            <legend>Filtros</legend>
            {socio ? (
              <>
                <div className="wsb-filtro">
                  <label htmlFor="f-perfil">Tipo de login</label>
                  <select
                    id="f-perfil"
                    value={perfil}
                    onChange={(e) => {
                      setPerfil(e.target.value)
                      setPessoa('')
                    }}
                  >
                    <option value="">Todo o escritório</option>
                    {PERFIS.map((p) => (
                      <option key={p.value} value={p.value}>
                        {p.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="wsb-filtro">
                  <label htmlFor="f-pessoa">Pessoa</label>
                  <select id="f-pessoa" value={pessoa} onChange={(e) => setPessoa(e.target.value)}>
                    <option value="">Todas</option>
                    {pessoasDoPerfil.map((p) => (
                      <option key={p.id} value={String(p.id)}>
                        {p.nome}
                      </option>
                    ))}
                  </select>
                </div>
              </>
            ) : (
              <p className="wsb-filtros-nota">Mostra apenas os agendamentos a seu cargo.</p>
            )}
            <div className="wsb-filtro">
              <label htmlFor="f-de">De</label>
              <input id="f-de" type="date" value={de} onChange={(e) => setDe(e.target.value)} />
            </div>
            <div className="wsb-filtro">
              <label htmlFor="f-ate">Até</label>
              <input
                id="f-ate"
                type="date"
                value={ate}
                onChange={(e) => setAte(e.target.value)}
                aria-describedby={datasInvalidas ? 'f-erro' : undefined}
              />
            </div>
            <div className="wsb-filtros-botoes">
              <button type="submit" className="wsb-topo-btn" disabled={datasInvalidas}>
                Filtrar
              </button>
              <button type="button" className="wsb-topo-btn" onClick={limpar}>
                Limpar filtros
              </button>
            </div>
            {datasInvalidas && (
              <p id="f-erro" className="wsb-filtros-erro" role="alert">
                A data «De» tem de ser anterior ou igual à data «Até».
              </p>
            )}
          </fieldset>
        </form>
      )}

      {parte !== 'filtros' && socio && (
        <fieldset className="wsb-copia">
          <legend>Cópia de segurança dos agendamentos passados</legend>
          <div className="wsb-filtro">
            <label htmlFor="c-de">Data inicial</label>
            <input
              id="c-de"
              type="date"
              value={copiaDe}
              max={hoje()}
              onChange={(e) => setCopiaDe(e.target.value)}
            />
          </div>
          <div className="wsb-filtro">
            <label htmlFor="c-ate">Data final</label>
            <input
              id="c-ate"
              type="date"
              value={copiaAte}
              max={hoje()}
              onChange={(e) => setCopiaAte(e.target.value)}
            />
          </div>
          <div className="wsb-filtros-botoes">
            {copiaInvalida ? (
              <span className="wsb-filtros-erro" role="alert">
                Escolha as duas datas (a inicial antes da final).
              </span>
            ) : (
              <>
                <a className="wsb-topo-btn" href={copia('csv')} download>
                  Descarregar CSV (Excel)
                </a>
                <a className="wsb-topo-btn" href={copia('json')} download>
                  Descarregar JSON
                </a>
              </>
            )}
          </div>
          <p className="wsb-filtros-nota">
            Inclui só agendamentos que já passaram, de todo o escritório. O ficheiro tem dados
            pessoais (RGPD): guarde-o num local seguro. Cada cópia fica registada na auditoria.
          </p>
        </fieldset>
      )}
    </div>
  )
}
