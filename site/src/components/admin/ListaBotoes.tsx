'use client'

import { RenderFields, useAllFormFields, useConfig, useDocumentInfo, useForm } from '@payloadcms/ui'
import type { ClientField } from 'payload'
import { reduceFieldsToValues } from 'payload/shared'
import React, { useEffect, useMemo, useRef, useState } from 'react'

import { botoesCSS, idBotaoPersonalizado, temAlteracoes, type BotaoPersonalizado, type ConfigBotoes } from '@/lib/botoes'
import { CATALOGO_BOTOES } from '@/lib/botoes-catalogo'

/**
 * Tabela de Definições › Botões (pedido de 02-12-2026), como as listas do back-office (Escritórios):
 * "N selecionados · Selecione tudo · Adicionar um botão · Editar · Eliminar · Visualizar".
 * - Os 19 botões do website vêm do código (lib/botoes-catalogo.ts): «Editar» guarda as alterações
 *   desse botão (lista «especificos») e «Eliminar» repõe «Por defeito».
 * - «Adicionar um botão» cria um botão do escritório (lista «personalizados»), que se escolhe nas
 *   chamadas para ação das páginas; «Eliminar» apaga-o.
 * As duas listas não se mostram à parte (Oculto.tsx): editam-se aqui, num painel por baixo da tabela,
 * com os campos do próprio Payload. Tudo fica gravado ao «Guardar» ou «Publicar», como o resto.
 */

type Linha = {
  chave: string
  tipo: 'site' | 'proprio'
  nome: string
  onde: string
  estilo: string
  estado: string
  erro: boolean
  /** Linhas da lista que guarda este botão («especificos» ou «personalizados»). */
  indices: number[]
  amostra: string
  dataBotao: string
  classes: string[]
}

type Valores = ConfigBotoes
type Modo = { botao?: string | null; textoBotao?: string | null }

const NOME_ESTILO: Record<string, string> = { principal: 'principal', secundario: 'secundário', 'principal ou secundário': 'principal ou secundário' }
const CLASSES: Record<string, string[]> = {
  principal: ['btn-primary'],
  secundario: ['btn-secondary'],
  'principal ou secundário': ['btn-primary', 'btn-secondary'],
}

/** Texto de exemplo para a pré-visualização: o que está entre «», ou o nome. */
function amostraDe(nome: string): string {
  return nome.match(/«([^»]+)»/)?.[1] ?? nome
}

function novoId(): string {
  const b = new Uint8Array(12)
  crypto.getRandomValues(b)
  return Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('')
}

function camposDe(fields: ClientField[] | undefined, nome: string): ClientField[] {
  const f = fields?.find((c) => 'name' in c && c.name === nome)
  return f && 'fields' in f ? (f.fields as ClientField[]) : []
}

export function ListaBotoes() {
  const [estado] = useAllFormFields()
  const { addFieldRow, removeFieldRow } = useForm()
  const { getEntityConfig } = useConfig()
  const { hasSavePermission } = useDocumentInfo()
  const podeEditar = hasSavePermission !== false

  const [selecionados, setSelecionados] = useState<Set<string>>(new Set())
  const [aEditar, setAEditar] = useState<string | null>(null)
  const [aVer, setAVer] = useState(false)
  const tituloEditor = useRef<HTMLHeadingElement>(null)
  const tituloPrevia = useRef<HTMLHeadingElement>(null)

  const global = getEntityConfig({ globalSlug: 'botoes' })
  const camposEspecificos = useMemo(() => camposDe(global?.fields, 'especificos'), [global])
  const camposPersonalizados = useMemo(() => camposDe(global?.fields, 'personalizados'), [global])

  // Uma lista vazia vem do formulário como o número de linhas (0): normaliza-se para [].
  const valores = useMemo<Valores>(() => {
    const v = reduceFieldsToValues(estado, true) as Record<string, unknown>
    const lista = <T,>(x: unknown): T[] => (Array.isArray(x) ? (x as T[]) : [])
    return {
      todos: v.todos as Valores['todos'],
      principais: v.principais as Valores['principais'],
      secundarios: v.secundarios as Valores['secundarios'],
      especificos: lista(v.especificos),
      personalizados: lista(v.personalizados),
    }
  }, [estado])
  const comErro = (prefixo: string) => Object.entries(estado).some(([k, v]) => k.startsWith(prefixo) && v?.valid === false)

  const linhas = useMemo<Linha[]>(() => {
    const especificos = valores.especificos ?? []
    const site = CATALOGO_BOTOES.map((b): Linha => {
      const indices = especificos.flatMap((e, i) => (e?.botao === b.id ? [i] : []))
      const erro = indices.some((i) => comErro(`especificos.${i}.`))
      const alterado = indices.some((i) => temAlteracoes(especificos[i]))
      return {
        chave: `site:${b.id}`,
        tipo: 'site',
        nome: b.nome,
        onde: b.onde,
        estilo: NOME_ESTILO[b.estilo] ?? b.estilo,
        estado: erro ? 'Por corrigir' : alterado ? 'Alterado' : 'Por defeito',
        erro,
        indices,
        amostra: amostraDe(b.nome),
        dataBotao: b.id,
        classes: CLASSES[b.estilo] ?? ['btn-primary'],
      }
    })
    const proprios = (valores.personalizados ?? []).map((p: BotaoPersonalizado, i): Linha => {
      const erro = comErro(`personalizados.${i}.`)
      return {
        chave: `proprio:${p.id ?? i}`,
        tipo: 'proprio',
        nome: p.nome?.trim() || 'Botão novo (sem nome)',
        onde: 'Chamadas para ação, onde o escolher',
        estilo: NOME_ESTILO[p.estilo ?? 'principal'] ?? 'principal',
        estado: erro ? 'Por corrigir' : 'Criado pelo escritório',
        erro,
        indices: [i],
        amostra: p.texto?.trim() || p.nome?.trim() || 'Botão novo',
        dataBotao: idBotaoPersonalizado(p.id) ?? '',
        classes: p.estilo === 'secundario' ? ['btn-secondary'] : ['btn-primary'],
      }
    })
    return [...site, ...proprios]
    // comErro lê `estado`, que já está nas dependências.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [valores, estado])

  // Contam só os botões que ainda existem (um eliminado sai da seleção e do painel sozinho).
  const escolhidas = linhas.filter((l) => selecionados.has(l.chave))
  const unica = escolhidas.length === 1 ? escolhidas[0] : null
  const todas = linhas.length > 0 && escolhidas.length === linhas.length

  const alternar = (chave: string) =>
    setSelecionados((s) => {
      const n = new Set(s)
      if (n.has(chave)) n.delete(chave)
      else n.add(chave)
      return n
    })
  const alternarTodas = () => setSelecionados(todas ? new Set() : new Set(linhas.map((l) => l.chave)))

  const abrirEditor = (chave: string) => {
    setAEditar(chave)
    setTimeout(() => tituloEditor.current?.focus(), 0)
  }

  const editar = () => {
    if (!unica || !podeEditar) return
    if (unica.tipo === 'site' && unica.indices.length === 0) {
      // Primeira alteração deste botão: uma linha nova na lista, já com o botão escolhido.
      const id = unica.dataBotao
      addFieldRow({
        path: 'especificos',
        rowIndex: valores.especificos?.length ?? 0,
        schemaPath: 'especificos',
        subFieldState: { botao: { initialValue: id, valid: true, value: id } },
      })
    }
    abrirEditor(unica.chave)
  }

  const adicionar = () => {
    if (!podeEditar) return
    const id = novoId()
    addFieldRow({
      path: 'personalizados',
      rowIndex: valores.personalizados?.length ?? 0,
      schemaPath: 'personalizados',
      subFieldState: { id: { initialValue: id, valid: true, value: id } },
    })
    const chave = `proprio:${id}`
    setSelecionados(new Set([chave]))
    abrirEditor(chave)
  }

  const podeEliminar = Boolean(unica && podeEditar && (unica.tipo === 'proprio' || unica.indices.length > 0))
  const eliminar = () => {
    if (!unica || !podeEliminar) return
    const pergunta =
      unica.tipo === 'site'
        ? `Repor «Por defeito» no botão ${unica.nome}? As alterações deste botão são apagadas; o botão continua no site. Fica gravado ao guardar.`
        : `Eliminar o botão «${unica.nome}»? As chamadas para ação que o usam voltam a mostrar o botão próprio do bloco. Fica gravado ao guardar.`
    if (!window.confirm(pergunta)) return
    const lista = unica.tipo === 'site' ? 'especificos' : 'personalizados'
    for (const i of [...unica.indices].sort((a, b) => b - a)) removeFieldRow({ path: lista, rowIndex: i })
    if (aEditar === unica.chave) setAEditar(null)
    setSelecionados(new Set())
  }

  const visualizar = () => {
    if (!escolhidas.length) return
    setAVer(true)
    setTimeout(() => tituloPrevia.current?.focus(), 0)
  }

  const emEdicao = linhas.find((l) => l.chave === aEditar) ?? null
  const contagem = escolhidas.length === 0 ? 'Nenhum selecionado' : escolhidas.length === 1 ? '1 selecionado' : `${escolhidas.length} selecionados`

  return (
    <div className="wsb-lista-botoes">
      <p className="wsb-lista-botoes-nota">
        Os {CATALOGO_BOTOES.length} botões do website e os criados pelo escritório. Selecione um para o editar ou eliminar, ou vários para os
        visualizar. As alterações ficam gravadas ao guardar.
      </p>

      <div className="wsb-selecao wsb-selecao--botoes" role="toolbar" aria-label="Ações dos botões selecionados">
        <span className={`wsb-contagem${escolhidas.length ? '' : ' wsb-contagem--vazia'}`} aria-live="polite">
          {contagem}
        </span>
        <button type="button" className="list-selection__button" onClick={alternarTodas} disabled={!linhas.length}>
          {todas ? 'Desmarcar tudo' : `Selecione tudo (${linhas.length})`}
        </button>
        {podeEditar && (
          <button type="button" className="wsb-criar-novo" onClick={adicionar}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 5v14M5 12h14" />
            </svg>
            Adicionar um botão
          </button>
        )}
        <button
          type="button"
          className="list-selection__button"
          onClick={editar}
          disabled={!unica || !podeEditar}
          title={unica ? undefined : 'Para editar, selecione um só botão'}
        >
          Editar
        </button>
        <button
          type="button"
          className="list-selection__button delete-documents__toggle"
          onClick={eliminar}
          disabled={!podeEliminar}
          title={
            !unica
              ? 'Para eliminar, selecione um só botão'
              : unica.tipo === 'site' && !unica.indices.length
                ? 'Este botão do website já está em «Por defeito»'
                : undefined
          }
        >
          Eliminar
        </button>
        <button
          type="button"
          className="list-selection__button"
          onClick={visualizar}
          disabled={!escolhidas.length}
          title={escolhidas.length ? undefined : 'Selecione um ou mais botões'}
        >
          Visualizar
        </button>
      </div>

      <div className="wsb-tabela-botoes-wrap">
        <table className="wsb-tabela-botoes">
          <thead>
            <tr>
              <th scope="col" className="wsb-col-escolha">
                <input
                  type="checkbox"
                  checked={todas}
                  ref={(el) => {
                    if (el) el.indeterminate = escolhidas.length > 0 && !todas
                  }}
                  onChange={alternarTodas}
                  aria-label={todas ? 'Desmarcar todos os botões' : 'Selecionar todos os botões'}
                />
              </th>
              <th scope="col">Botão</th>
              <th scope="col">Onde aparece</th>
              <th scope="col">Estilo</th>
              <th scope="col">Estado</th>
            </tr>
          </thead>
          <tbody>
            {linhas.map((l) => {
              const id = `wsb-botao-${l.chave.replace(/[^a-z0-9-]/gi, '-')}`
              return (
                <tr key={l.chave} className={selecionados.has(l.chave) ? 'is-selecionada' : undefined}>
                  <td className="wsb-col-escolha">
                    <input id={id} type="checkbox" checked={selecionados.has(l.chave)} onChange={() => alternar(l.chave)} />
                  </td>
                  <td>
                    <label htmlFor={id}>{l.nome}</label>
                  </td>
                  <td>{l.onde}</td>
                  <td>{l.estilo}</td>
                  <td>
                    <span className={`wsb-estado-botao wsb-estado-botao--${l.erro ? 'erro' : l.estado === 'Por defeito' ? 'defeito' : 'alterado'}`}>{l.estado}</span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {emEdicao && (
        <EditorBotao
          linha={emEdicao}
          campos={emEdicao.tipo === 'site' ? camposEspecificos : camposPersonalizados}
          estado={estado}
          podeEditar={podeEditar}
          titulo={tituloEditor}
          fechar={() => setAEditar(null)}
        />
      )}

      {aVer && escolhidas.length > 0 && <PreviaBotoes linhas={escolhidas} valores={valores} titulo={tituloPrevia} fechar={() => setAVer(false)} />}
    </div>
  )
}

/** Painel «Editar» por baixo da tabela: os campos do botão, os mesmos do Payload. */
function EditorBotao({
  linha,
  campos,
  estado,
  podeEditar,
  titulo,
  fechar,
}: {
  linha: Linha
  campos: ClientField[]
  estado: ReturnType<typeof useAllFormFields>[0]
  podeEditar: boolean
  titulo: React.RefObject<HTMLHeadingElement | null>
  fechar: () => void
}) {
  const lista = linha.tipo === 'site' ? 'especificos' : 'personalizados'
  const indice = linha.indices[0]
  if (indice === undefined) return null
  const carregando = Boolean(estado[lista]?.rows?.[indice]?.isLoading)
  return (
    <section className={`wsb-editor-botao wsb-editor-botao--${linha.tipo}`} aria-labelledby="wsb-editor-botao-titulo">
      <div className="wsb-editor-botao-topo">
        <h3 id="wsb-editor-botao-titulo" ref={titulo} tabIndex={-1}>
          {linha.tipo === 'site' ? `Editar: ${linha.nome}` : `Editar o botão «${linha.nome}»`}
        </h3>
        <button type="button" className="list-selection__button" onClick={fechar}>
          Fechar
        </button>
      </div>
      <p className="wsb-editor-botao-nota">
        {linha.tipo === 'site'
          ? 'O que ficar em «Por defeito» ou vazio segue as opções de todos os botões, mais abaixo.'
          : 'Escolha este botão numa chamada para ação (Páginas › Blocos). O que ficar em «Por defeito» ou vazio segue as opções de todos os botões.'}
      </p>
      {carregando ? (
        <p>A carregar…</p>
      ) : (
        <RenderFields
          fields={campos}
          forceRender
          margins="small"
          parentIndexPath=""
          parentPath={`${lista}.${indice}`}
          parentSchemaPath={lista}
          permissions={true}
          readOnly={!podeEditar}
        />
      )}
    </section>
  )
}

/** Painel «Visualizar»: os botões escolhidos, nos modos claro e escuro, com as opções atuais (ainda por guardar). */
function PreviaBotoes({
  linhas,
  valores,
  titulo,
  fechar,
}: {
  linhas: Linha[]
  valores: ConfigBotoes
  titulo: React.RefObject<HTMLHeadingElement | null>
  fechar: () => void
}) {
  const [tema, setTema] = useState<{ claro?: Modo; escuro?: Modo } | null>(null)
  useEffect(() => {
    let vivo = true
    fetch('/api/globals/tema?depth=0', { credentials: 'include' })
      .then((r) => (r.ok ? r.json() : null))
      .then((t) => vivo && setTema(t))
      .catch(() => undefined)
    return () => {
      vivo = false
    }
  }, [])
  const hex = (v?: string | null) => (v && /^#[0-9a-f]{6}$/i.test(v) ? v : null)
  const vars = (m: Modo | undefined, sel: string) => {
    const r = [hex(m?.botao) && `--cta:${hex(m?.botao)}`, hex(m?.textoBotao) && `--on-cta:${hex(m?.textoBotao)}`].filter(Boolean)
    return r.length ? `${sel}{${r.join(';')}}` : ''
  }
  // O mesmo CSS do site (lib/botoes.ts), limitado a este painel.
  const css = vars(tema?.claro, '.wsb-previa .wsb-previa-claro') + vars(tema?.escuro, '.wsb-previa .wsb-previa-escuro') + botoesCSS(valores, '.wsb-previa ')

  return (
    <section className="wsb-previa" aria-labelledby="wsb-previa-titulo">
      <style>{css}</style>
      <div className="wsb-editor-botao-topo">
        <h3 id="wsb-previa-titulo" ref={titulo} tabIndex={-1}>
          Visualizar {linhas.length === 1 ? '1 botão' : `${linhas.length} botões`}
        </h3>
        <button type="button" className="list-selection__button" onClick={fechar}>
          Fechar
        </button>
      </div>
      <p className="wsb-editor-botao-nota">Como ficam no site com as opções atuais, ainda antes de guardar. Passe o rato ou prima um botão para ver o efeito.</p>
      <ul className="wsb-previa-lista">
        {linhas.map((l) => (
          <li key={l.chave}>
            <p className="wsb-previa-nome">{l.nome}</p>
            <div className="wsb-previa-modos">
              {(['claro', 'escuro'] as const).map((modo) => (
                <div key={modo} className={`wsb-previa-modo wsb-previa-${modo}`}>
                  <span className="wsb-previa-etiqueta">Modo {modo}</span>
                  {l.classes.map((c) => (
                    <button key={c} type="button" tabIndex={-1} aria-hidden="true" className={`btn ${c}`} data-botao={l.dataBotao || undefined}>
                      {l.amostra}
                    </button>
                  ))}
                </div>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
