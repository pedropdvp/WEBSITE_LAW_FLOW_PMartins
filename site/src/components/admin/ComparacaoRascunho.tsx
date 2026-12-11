'use client'

import { toast, useConfig, useDocumentInfo, useFormFields } from '@payloadcms/ui'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import React, { useState } from 'react'

import { type Alteracao, diffPalavras } from '@/lib/rascunhos'

function Realce({ antes, depois, lado }: { antes: string; depois: string; lado: 'antes' | 'depois' }) {
  const pedacos = diffPalavras(antes, depois)
  return (
    <>
      {pedacos.map((p, i) => {
        if (p.tipo === 'igual') return <span key={i}>{p.texto}</span>
        if (lado === 'antes' && p.tipo === 'removido') return <del key={i}>{p.texto}</del>
        if (lado === 'depois' && p.tipo === 'adicionado') return <ins key={i}>{p.texto}</ins>
        return null
      })}
    </>
  )
}

/**
 * Definições > Rascunhos > um pedido: tabela "antes" (publicado) e "depois"
 * (rascunho), campo a campo, com o que sai riscado e o que entra sublinhado,
 * e os botões do Sócio (editar o rascunho, aprovar e publicar, rejeitar).
 */
export function ComparacaoRascunho() {
  const { id } = useDocumentInfo()
  const { config } = useConfig()
  const router = useRouter()
  const [aguardar, setAguardar] = useState<'aprovar' | 'rejeitar' | null>(null)
  const alteracoes = useFormFields(([f]) => f.alteracoes?.value) as Alteracao[] | undefined
  const estado = useFormFields(([f]) => f.estado?.value) as string | undefined
  const colecao = useFormFields(([f]) => f.colecao?.value) as string | undefined
  const documento = useFormFields(([f]) => f.documento?.value) as string | undefined
  const novo = Boolean(useFormFields(([f]) => f.novo?.value))
  const admin = config.routes.admin
  const api = `${config.serverURL}${config.routes.api}`
  const lista = alteracoes ?? []

  const decidir = async (acao: 'aprovar' | 'rejeitar') => {
    const pergunta =
      acao === 'aprovar'
        ? 'Publicar estas alterações no site?'
        : 'Rejeitar este rascunho? O conteúdo volta à versão publicada (o rascunho fica no histórico de versões).'
    if (!window.confirm(pergunta)) return
    setAguardar(acao)
    try {
      const r = await fetch(`${api}/rascunhos/${id}/${acao}`, { method: 'POST', credentials: 'include' })
      const j = (await r.json().catch(() => ({}))) as { mensagem?: string; errors?: { message?: string }[] }
      const mensagem = j.mensagem ?? j.errors?.[0]?.message ?? (r.ok ? 'Feito.' : 'Não foi possível concluir.')
      if (r.ok) {
        toast.success(mensagem)
        router.refresh()
      } else toast.error(mensagem)
    } finally {
      setAguardar(null)
    }
  }

  return (
    <section className="wsb-rascunho" aria-labelledby="wsb-rascunho-titulo">
      <h2 id="wsb-rascunho-titulo">O que muda</h2>
      <p className="wsb-rascunho-ajuda">
        {novo
          ? 'Conteúdo novo: ainda não existe no site. A coluna "Antes" fica vazia.'
          : 'Antes: o que está publicado no site. Depois: o texto do rascunho. O que sai aparece riscado; o que entra, sublinhado.'}
      </p>

      {lista.length === 0 ? (
        <p className="wsb-rascunho-vazio">O rascunho não altera nenhum campo de texto (pode ter mudado só a ordem ou uma imagem).</p>
      ) : (
        <div className="wsb-rascunho-tabela-wrap">
          <table className="wsb-rascunho-tabela">
            <thead>
              <tr>
                <th scope="col">Campo</th>
                <th scope="col">Antes (publicado)</th>
                <th scope="col">Depois (rascunho)</th>
              </tr>
            </thead>
            <tbody>
              {lista.map((a) => (
                <tr key={a.campo}>
                  <th scope="row">{a.campo}</th>
                  <td>{a.antes ? <Realce antes={a.antes} depois={a.depois} lado="antes" /> : <em>(vazio)</em>}</td>
                  <td>{a.depois ? <Realce antes={a.antes} depois={a.depois} lado="depois" /> : <em>(vazio)</em>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="wsb-rascunho-acoes">
        {colecao && documento && (
          // Pendente: o Sócio pode editar o rascunho antes de o aprovar (pedido de 08-11-2026).
          <Link
            className={estado === 'pendente' ? 'wsb-topo-btn wsb-rascunho-editar' : 'wsb-topo-btn'}
            href={`${admin}/collections/${colecao}/${documento}${estado === 'pendente' ? `?pedido=${id}` : ''}`}
            prefetch={false}
          >
            {estado === 'pendente' ? 'Editar o rascunho' : 'Abrir o conteúdo'}
          </Link>
        )}
        {estado === 'pendente' && (
          <>
            <button type="button" className="wsb-topo-btn wsb-rascunho-aprovar" disabled={aguardar !== null} onClick={() => decidir('aprovar')}>
              {aguardar === 'aprovar' ? 'A publicar…' : 'Aprovar e publicar'}
            </button>
            <button type="button" className="wsb-topo-btn wsb-rascunho-rejeitar" disabled={aguardar !== null} onClick={() => decidir('rejeitar')}>
              {aguardar === 'rejeitar' ? 'A rejeitar…' : 'Rejeitar'}
            </button>
          </>
        )}
      </div>
    </section>
  )
}
