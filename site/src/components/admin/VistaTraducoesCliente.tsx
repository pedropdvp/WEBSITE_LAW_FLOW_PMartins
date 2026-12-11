'use client'

import { toast, useAuth, useConfig } from '@payloadcms/ui'
import React, { useCallback, useEffect, useMemo, useState } from 'react'

type Lingua = 'en' | 'fr' | 'es'
type Estado = 'automatica' | 'revista' | 'aprovada' | null
type Linha = {
  alvo: string
  titulo: string
  grupo: string
  editar: string
  total: number
  traduzidos: number
  estado: Estado
  vazios: string[]
  iguais: string[]
  vaziosPT: string[]
}
type Tradutor = { configurado: boolean; nome: string | null; uso: { usados: number; limite: number } | null }

const LINGUAS: { code: Lingua; nome: string }[] = [
  { code: 'en', nome: 'Inglês' },
  { code: 'fr', nome: 'Francês' },
  { code: 'es', nome: 'Espanhol' },
]

const ROTULO: Record<Exclude<Estado, null>, string> = {
  automatica: 'Automática, por rever',
  revista: 'Revista, falta o OK do Sócio',
  aprovada: 'Aprovada',
}

type Filtro = 'todas' | 'falta' | 'automatica' | 'revista' | 'aprovada'
const FILTROS: { valor: Filtro; rotulo: string }[] = [
  { valor: 'todas', rotulo: 'Todas' },
  { valor: 'falta', rotulo: 'Com textos por traduzir' },
  { valor: 'automatica', rotulo: 'Automáticas, por rever' },
  { valor: 'revista', rotulo: 'À espera do Sócio' },
  { valor: 'aprovada', rotulo: 'Aprovadas' },
]

const falta = (l: Linha) => l.total > 0 && l.traduzidos < l.total
const lista = (xs: string[]) => xs.join(', ')

/** O que está por trás do número: o que falta traduzir, o que ficou igual ao PT e o que está vazio em PT. */
function Campos({ l, nome }: { l: Linha; nome: string }) {
  const iguaisPorTraduzir = l.estado ? [] : l.iguais
  const iguaisMantidos = l.estado ? l.iguais : []
  const partes = [
    l.vazios.length ? `${l.vazios.length} por traduzir` : '',
    iguaisPorTraduzir.length ? `${iguaisPorTraduzir.length} igual ao PT, por traduzir` : '',
    iguaisMantidos.length ? `${iguaisMantidos.length} igual ao PT` : '',
    l.vaziosPT.length ? `${l.vaziosPT.length} vazio em PT` : '',
  ].filter(Boolean)
  if (!partes.length) return null
  return (
    <details className="wsb-traducoes__campos">
      <summary>{partes.join(' · ')}</summary>
      <dl>
        {l.vazios.length > 0 && (
          <>
            <dt>Por traduzir (vazios em {nome.toLowerCase()}):</dt>
            <dd>{lista(l.vazios)}</dd>
          </>
        )}
        {iguaisPorTraduzir.length > 0 && (
          <>
            <dt>Iguais ao português, ainda por traduzir:</dt>
            <dd>{lista(iguaisPorTraduzir)}</dd>
          </>
        )}
        {iguaisMantidos.length > 0 && (
          <>
            <dt>Iguais ao português, mantidos (nome próprio, a mesma palavra ou texto provisório):</dt>
            <dd>{lista(iguaisMantidos)}</dd>
          </>
        )}
        {l.vaziosPT.length > 0 && (
          <>
            <dt>Vazios em português, nada a traduzir (preencha primeiro em PT, se for preciso):</dt>
            <dd>{lista(l.vaziosPT)}</dd>
          </>
        )}
      </dl>
    </details>
  )
}
const numero = (n: number) => n.toLocaleString('pt-PT')

/**
 * Definições › Traduções: por língua, cada ficha traduzível com os textos já
 * traduzidos e o estado da revisão. Daqui:
 * - traduz-se automaticamente tudo o que falta (uma ficha de cada vez, com progresso);
 * - um Assistente ou Advogado marca uma ficha como revista;
 * - o Sócio dá o OK final (e a tradução passa a aparecer no site).
 */
export function VistaTraducoesCliente() {
  const { config } = useConfig()
  const { user } = useAuth()
  const api = `${config.serverURL}${config.routes.api}`
  const perfil = (user as { perfil?: string } | null)?.perfil
  const socio = perfil === 'socio' || perfil === 'admin'
  const podeRever = socio || perfil === 'assistente' || perfil === 'advogado'

  const [lingua, setLingua] = useState<Lingua>('en')
  const [linhas, setLinhas] = useState<Linha[] | null>(null)
  const [tradutor, setTradutor] = useState<Tradutor | null>(null)
  const [ligadas, setLigadas] = useState<Record<string, boolean>>({})
  const [filtro, setFiltro] = useState<Filtro>('todas')
  const [progresso, setProgresso] = useState<{ feitas: number; total: number; atual: string } | null>(null)
  const [aOcupar, setAOcupar] = useState<string | null>(null)
  const [erros, setErros] = useState<string[]>([])
  const [avisos, setAvisos] = useState<string[]>([])

  const nome = LINGUAS.find((l) => l.code === lingua)?.nome ?? lingua

  // Só lê (sem mudar o estado): usado no efeito e depois de cada ação.
  const buscar = useCallback(
    () =>
      Promise.all([
        fetch(`${api}/traducoes/resumo?lingua=${lingua}`, { credentials: 'include' }).then((x) => (x.ok ? x.json() : null)),
        fetch(`${api}/traducoes/tradutor`, { credentials: 'include' }).then((x) => (x.ok ? x.json() : null)),
        fetch(`${api}/globals/idiomas?depth=0`, { credentials: 'include' }).then((x) => (x.ok ? x.json() : null)),
      ]).catch(() => [null, null, null]),
    [api, lingua],
  )
  const aplicar = useCallback(([r, t, i]: unknown[]) => {
    // Listas por omissão: uma resposta de um servidor ainda sem esta versão não as traz.
    setLinhas((((r as { linhas?: Linha[] } | null)?.linhas as Linha[]) ?? []).map((l) => ({ ...l, vazios: l.vazios ?? [], iguais: l.iguais ?? [], vaziosPT: l.vaziosPT ?? [] })))
    setTradutor(t as Tradutor | null)
    setLigadas((i as Record<string, boolean>) ?? {})
  }, [])
  const carregar = useCallback(async () => aplicar(await buscar()), [aplicar, buscar])

  useEffect(() => {
    let vivo = true
    buscar().then((d) => vivo && aplicar(d))
    return () => {
      vivo = false
    }
  }, [buscar, aplicar])

  const pedir = useCallback(
    async (caminho: string, corpo: Record<string, unknown>) => {
      const r = await fetch(`${api}/traducoes/${caminho}`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(corpo),
      })
      const j = (await r.json().catch(() => ({}))) as { mensagem?: string; textos?: number; avisos?: string[] }
      if (!r.ok) throw new Error(j.mensagem || `Erro ${r.status}`)
      return j
    },
    [api],
  )

  const porTraduzir = useMemo(() => (linhas ?? []).filter(falta), [linhas])

  const traduzirTudo = useCallback(async () => {
    if (!porTraduzir.length) return
    if (!window.confirm(`Traduzir automaticamente para ${nome.toLowerCase()} ${porTraduzir.length} fichas? Só se preenchem os textos vazios ou ainda iguais ao português. A tradução fica por rever e só aparece no site depois do OK do Sócio.`)) return
    setErros([])
    setAvisos([])
    const novosErros: string[] = []
    const novosAvisos: string[] = []
    for (const [i, l] of porTraduzir.entries()) {
      setProgresso({ feitas: i, total: porTraduzir.length, atual: l.titulo })
      try {
        const j = await pedir('automatica', { alvo: l.alvo, lingua })
        for (const a of j.avisos ?? []) novosAvisos.push(`${l.titulo} › ${a}`)
      } catch (e) {
        novosErros.push(`${l.titulo}: ${(e as Error).message}`)
        // Limite gratuito do mês atingido ou tradutor por configurar: não vale a pena continuar.
        if (/limite gratuito|configurad|chave/i.test((e as Error).message)) break
      }
    }
    setProgresso(null)
    setErros(novosErros)
    setAvisos(novosAvisos)
    if (novosErros.length) toast.error(`Tradução concluída com ${novosErros.length} erro(s).`)
    else if (novosAvisos.length) toast.warning(`Tradução concluída. ${novosAvisos.length} campo(s) ficam por traduzir à mão (ver a lista).`)
    else toast.success('Tradução automática concluída. Falta rever e o OK do Sócio.')
    await carregar()
  }, [porTraduzir, nome, pedir, lingua, carregar])

  const acao = useCallback(
    async (l: Linha, tipo: 'automatica' | 'revista' | 'aprovar') => {
      setAOcupar(`${l.alvo}:${tipo}`)
      try {
        if (tipo === 'automatica') {
          const j = await pedir('automatica', { alvo: l.alvo, lingua })
          toast.success(j.textos ? `${l.titulo}: ${j.textos} textos traduzidos, por rever.` : `${l.titulo}: não havia textos por traduzir.`)
          if (j.avisos?.length) {
            setAvisos(j.avisos.map((a) => `${l.titulo} › ${a}`))
            toast.warning(`${l.titulo}: ${j.avisos.length} campo(s) ficam por traduzir à mão (ver a lista).`)
          }
        } else {
          const j = await pedir('estado', { alvo: l.alvo, lingua, acao: tipo })
          toast.success(`${l.titulo}: ${j.mensagem ?? 'estado atualizado'}.`)
        }
        await carregar()
      } catch (e) {
        toast.error((e as Error).message)
      } finally {
        setAOcupar(null)
      }
    },
    [pedir, lingua, carregar],
  )

  const visiveis = (linhas ?? []).filter((l) =>
    filtro === 'todas' ? true : filtro === 'falta' ? falta(l) : l.estado === filtro,
  )
  const contagem = (e: Exclude<Estado, null>) => (linhas ?? []).filter((l) => l.estado === e).length

  return (
    <div className="wsb-traducoes__vista">
      <h1>Traduções</h1>
      <p className="wsb-traducoes__intro">
        A tradução automática é uma primeira versão. Um Assistente ou Advogado revê e marca como revista; o Sócio dá o OK
        final. Até lá, o site mostra essa ficha em português nessa língua.
      </p>

      <div className="wsb-traducoes__linguas" role="group" aria-label="Língua">
        {LINGUAS.map((l) => (
          <button
            key={l.code}
            type="button"
            className={`btn btn--size-small btn--no-margin ${lingua === l.code ? 'btn--style-primary' : 'btn--style-secondary'}`}
            aria-pressed={lingua === l.code}
            onClick={() => {
              if (l.code === lingua) return
              setLinhas(null)
              setLingua(l.code)
            }}
            disabled={Boolean(progresso)}
          >
            <span className="btn__content">
              <span className="btn__label">{l.nome}</span>
            </span>
          </button>
        ))}
      </div>

      <ul className="wsb-traducoes__estado">
        <li>
          {ligadas[lingua]
            ? `${nome} está ligado no site.`
            : `${nome} ainda não aparece no site: ligue-o em Definições › Idiomas quando as traduções estiverem aprovadas.`}
        </li>
        <li>
          {!tradutor
            ? 'A verificar o tradutor…'
            : tradutor.configurado
              ? `Tradutor: ${tradutor.nome}${tradutor.uso ? ` (${numero(tradutor.uso.usados)} de ${numero(tradutor.uso.limite)} caracteres gratuitos usados este mês)` : ''}.`
              : 'Tradução automática por configurar: falta a chave gratuita da DeepL (DEEPL_API_KEY) no servidor.'}
        </li>
        {linhas && (
          <li>
            {linhas.length} fichas · {porTraduzir.length} com textos por traduzir · {contagem('automatica')} automáticas por rever ·{' '}
            {contagem('revista')} à espera do Sócio · {contagem('aprovada')} aprovadas
          </li>
        )}
      </ul>

      <div className="wsb-traducoes__acoes">
        <button
          type="button"
          className="btn btn--style-primary btn--size-medium btn--no-margin"
          onClick={traduzirTudo}
          disabled={!tradutor?.configurado || !porTraduzir.length || Boolean(progresso) || !linhas}
        >
          <span className="btn__content">
            <span className="btn__label">
              {progresso ? 'A traduzir…' : `Traduzir automaticamente o que falta (${porTraduzir.length} fichas)`}
            </span>
          </span>
        </button>
        <label className="wsb-traducoes__filtro">
          Mostrar{' '}
          <select value={filtro} onChange={(e) => setFiltro(e.target.value as Filtro)}>
            {FILTROS.map((f) => (
              <option key={f.valor} value={f.valor}>
                {f.rotulo}
              </option>
            ))}
          </select>
        </label>
      </div>

      <p className="wsb-traducoes__progresso" role="status" aria-live="polite">
        {progresso ? `A traduzir ${progresso.feitas + 1} de ${progresso.total}: ${progresso.atual}` : ''}
      </p>
      {erros.length > 0 && (
        <div className="wsb-traducoes__erros" role="alert">
          <p>Não foi possível traduzir:</p>
          <ul>
            {erros.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
        </div>
      )}

      {avisos.length > 0 && (
        <div className="wsb-traducoes__avisos" role="status">
          <p>Traduzido, exceto estes campos (não cumprem as regras da ficha; traduza-os ou encurte-os à mão):</p>
          <ul>
            {avisos.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
        </div>
      )}

      {!linhas ? (
        <p>A carregar…</p>
      ) : (
        <table className="wsb-traducoes__tabela">
          <caption className="sr-only">Fichas traduzíveis em {nome.toLowerCase()}</caption>
          <thead>
            <tr>
              <th scope="col">Ficha</th>
              <th scope="col">Secção</th>
              <th scope="col">Textos traduzidos</th>
              <th scope="col">Estado</th>
              <th scope="col">Ações</th>
            </tr>
          </thead>
          <tbody>
            {visiveis.map((l) => (
              <tr key={l.alvo}>
                <td>
                  <a href={l.editar}>{l.titulo}</a>
                </td>
                <td>{l.grupo}</td>
                <td>
                  {l.total === 0 ? (l.vaziosPT.length ? 'Nada a traduzir (vazio em PT)' : '—') : `${l.traduzidos} de ${l.total}`}
                  <Campos l={l} nome={nome} />
                </td>
                <td>
                  <span className={`wsb-traducoes__selo wsb-traducoes__selo--${l.estado ?? 'nenhum'}`}>{l.estado ? ROTULO[l.estado] : '—'}</span>
                </td>
                <td className="wsb-traducoes__botoes">
                  {tradutor?.configurado && falta(l) && (
                    <button type="button" className="btn btn--style-secondary btn--size-small btn--no-margin" disabled={Boolean(aOcupar || progresso)} onClick={() => acao(l, 'automatica')}>
                      <span className="btn__content"><span className="btn__label">Traduzir</span></span>
                    </button>
                  )}
                  {!socio && podeRever && l.estado === 'automatica' && (
                    <button type="button" className="btn btn--style-secondary btn--size-small btn--no-margin" disabled={Boolean(aOcupar || progresso)} onClick={() => acao(l, 'revista')}>
                      <span className="btn__content"><span className="btn__label">Marcar como revista</span></span>
                    </button>
                  )}
                  {socio && (l.estado === 'automatica' || l.estado === 'revista') && (
                    <button type="button" className="btn btn--style-primary btn--size-small btn--no-margin" disabled={Boolean(aOcupar || progresso)} onClick={() => acao(l, 'aprovar')}>
                      <span className="btn__content"><span className="btn__label">Aprovar</span></span>
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {visiveis.length === 0 && (
              <tr>
                <td colSpan={5}>Nenhuma ficha neste filtro.</td>
              </tr>
            )}
          </tbody>
        </table>
      )}
    </div>
  )
}
