'use client'

import { toast, useConfig, useFormFields, useLocale } from '@payloadcms/ui'
import React, { useCallback, useEffect, useId, useState } from 'react'

import type { EntradaMenu } from '@/lib/menu-site'

type Linha = { id: number | string | null; rotulo: string; destino: string; ordem: number; semPT?: boolean }
type Resposta = { entrada: EntradaMenu | null; menuTopo: Linha[]; podeEditar: boolean; agendamento: boolean }

const ordinal = (n: number) => `${n}.º`

/**
 * Menus > (página): quadro "Menu do site". Texto da entrada no menu, se
 * aparece, em que menus (topo, rodapé) e em que posição. Grava a entrada da
 * página (registo em Links) com as regras de sempre: só o Sócio altera, no
 * máximo 10 entradas no menu do topo, histórico de versões.
 *
 * destino: caminho da página no site ("/", "/contactos", "/equipa"…); vazio
 * quando a página ainda não foi guardada.
 */
export function MenuDoSite({
  destino,
  nome,
  semVisivel = false,
  children,
}: {
  destino: string
  nome?: string
  semVisivel?: boolean
  /** Nas listas (Agendamentos, Equipa…): o acesso ao título, à introdução, aos blocos e ao SEO da página, num segundo retângulo. */
  children?: React.ReactNode
}) {
  // «Onde aparece no website – …» (pedido de 11-11-2026; antes «Menu Equipa no website»); sem nome, «Menu do site».
  // Com a página da lista junta (children), um só quadro «Menu Equipa –» com dois retângulos:
  // «Onde aparece no website» e «Editar e / ou Publicar».
  const titulo = nome ? (children ? `Menu ${nome} –` : 'Onde aparece no website –') : 'Menu do site'
  const { config } = useConfig()
  const locale = useLocale()
  const api = `${config.serverURL}${config.routes.api}`
  const id = useId()
  const [dados, setDados] = useState<Resposta | null>(null)
  const [form, setForm] = useState<EntradaMenu | null>(null)
  const [aguardar, setAguardar] = useState(false)

  const carregar = useCallback(async () => {
    if (!destino) return
    const r = await fetch(`${api}/links/menu?destino=${encodeURIComponent(destino)}&locale=${locale?.code ?? 'pt'}`, { credentials: 'include' })
    if (!r.ok) return
    const j = (await r.json()) as Resposta
    setDados(j)
    const ultima = j.menuTopo.reduce((m, l) => Math.max(m, l.ordem), 0)
    setForm(j.entrada ?? { rotulo: '', visivel: false, topo: true, rodape: true, ordem: ultima + 10 })
  }, [api, destino, locale?.code])

  useEffect(() => {
    const t = window.setTimeout(() => void carregar(), 0)
    return () => window.clearTimeout(t)
  }, [carregar])

  if (!destino) {
    return (
      <section className="wsb-menu-site">
        <h2 className="wsb-menu-site-titulo">{titulo}</h2>
        <p className="wsb-menu-site-estado">Guarde a página primeiro; depois pode pô-la no menu do topo ou do rodapé.</p>
      </section>
    )
  }
  if (!dados || !form) return null

  const e = dados.entrada
  const ag = dados.agendamento
  const visivelAgora = Boolean(e && e.visivel)
  const pos = dados.menuTopo.findIndex((l) => l.destino === destino)
  const onde = !e ? '' : e.topo && e.rodape ? 'menu do topo e no menu do rodapé' : e.topo ? 'menu do topo' : 'menu do rodapé'
  const estado = !e
    ? 'Esta página não está no menu do site.'
    : !visivelAgora
      ? ag
        ? 'Escondido: o Agendamento só aparece no menu quando «Visível no site» está ligado.'
        : `Escondido do menu (${onde}).`
      : `Aparece no ${onde}${e.topo && pos >= 0 ? `, em ${ordinal(pos + 1)} lugar` : ''}, como «${e.rotulo}».`

  const mudar = (p: Partial<EntradaMenu>) => setForm((f) => (f ? { ...f, ...p } : f))
  const gravar = async () => {
    setAguardar(true)
    try {
      const r = await fetch(`${api}/links/menu`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, destino, locale: locale?.code ?? 'pt' }),
      })
      const j = (await r.json().catch(() => ({}))) as { mensagem?: string }
      if (r.ok) {
        toast.success(j.mensagem ?? 'Menu do site atualizado.')
        await carregar()
      } else toast.error(j.mensagem ?? 'Não foi possível gravar o menu.')
    } finally {
      setAguardar(false)
    }
  }
  // Apagar uma entrada da lista (inclui as duplicadas e as gravadas só noutra língua).
  const apagar = async (l: Linha) => {
    if (l.id == null) return
    const nomeEntrada = l.rotulo || l.destino || 'esta entrada'
    const aviso = l.destino === '/agendamento' ? ' O Agendamento volta ao lugar de sempre (posição 50, nos dois menus).' : ''
    if (!window.confirm(`Apagar «${nomeEntrada}» (posição ${l.ordem}) dos menus do topo e do rodapé?${aviso}`)) return
    setAguardar(true)
    try {
      const r = await fetch(`${api}/links/menu/apagar`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: l.id }),
      })
      const j = (await r.json().catch(() => ({}))) as { mensagem?: string }
      if (r.ok) {
        toast.success(j.mensagem ?? 'Entrada apagada do menu.')
        await carregar()
      } else toast.error(j.mensagem ?? 'Não foi possível apagar.')
    } finally {
      setAguardar(false)
    }
  }
  // Enter num campo deste quadro não grava a página inteira.
  const semEnter = (ev: React.KeyboardEvent) => {
    if (ev.key === 'Enter') {
      ev.preventDefault()
      void gravar()
    }
  }

  return (
    <section className="wsb-menu-site" aria-labelledby={`${id}-t`}>
      <details>
        <summary>
          <span id={`${id}-t`} className="wsb-menu-site-titulo">
            {titulo}
          </span>
          <span className={`wsb-menu-site-estado ${visivelAgora ? 'sim' : 'nao'}`}>{estado}</span>
        </summary>
        <div className={children ? 'wsb-menu-site-corpo wsb-menu-site-corpo--caixas' : 'wsb-menu-site-corpo'}>
          <div className={children ? 'wsb-menu-site-caixa' : 'wsb-menu-site-entrada'}>
          {children && <h3 className="wsb-menu-site-caixa-titulo">Onde aparece no website</h3>}
          {!dados.podeEditar && <p className="wsb-menu-site-nota">Só o Sócio altera os menus do site.</p>}
          <fieldset disabled={!dados.podeEditar || aguardar}>
            <legend className="wsb-sr">Entrada desta página no menu do site</legend>
            {!ag && !semVisivel && (
              <label className="wsb-menu-site-check">
                <input type="checkbox" checked={form.visivel} onChange={(ev) => mudar({ visivel: ev.target.checked })} />
                <span>{nome ? `Visível no menu ${nome}` : 'Visível no menu'}</span>
              </label>
            )}
            <div className="wsb-menu-site-linha">
              <div className="wsb-filtro wsb-menu-site-texto">
                <label htmlFor={`${id}-r`}>Texto no menu{locale?.code && locale.code !== 'pt' ? ` (${locale.code.toUpperCase()})` : ''}</label>
                <input id={`${id}-r`} value={form.rotulo} onKeyDown={semEnter} onChange={(ev) => mudar({ rotulo: ev.target.value })} />
              </div>
              <div className="wsb-filtro">
                <label htmlFor={`${id}-o`}>Ordem</label>
                <input id={`${id}-o`} type="number" step={1} value={form.ordem} onKeyDown={semEnter} onChange={(ev) => mudar({ ordem: Number(ev.target.value) })} />
              </div>
            </div>
            <div className="wsb-menu-site-linha">
              <label className="wsb-menu-site-check">
                <input type="checkbox" checked={form.topo} onChange={(ev) => mudar({ topo: ev.target.checked })} />
                <span>Menu do topo</span>
              </label>
              <label className="wsb-menu-site-check">
                <input type="checkbox" checked={form.rodape} onChange={(ev) => mudar({ rodape: ev.target.checked })} />
                <span>Menu do rodapé</span>
              </label>
            </div>
            {(ag || semVisivel) && <p className="wsb-menu-site-nota">Mostrar ou esconder: interruptor «Visível no site», no topo desta página.</p>}
            <button type="button" className="wsb-topo-btn" onClick={() => void gravar()}>
              {aguardar ? 'A gravar…' : 'Gravar menu'}
            </button>
          </fieldset>
          {dados.menuTopo.length > 0 && (
            <div className="wsb-menu-site-ordem">
              <p>Ordem atual do menu do topo (menor primeiro):</p>
              <ol>
                {dados.menuTopo.map((l) => (
                  <li key={l.id ?? `${l.destino}-${l.ordem}`} aria-current={l.destino === destino ? 'true' : undefined}>
                    <span>{l.ordem}</span> {l.rotulo || <em>(sem texto)</em>}
                    {l.semPT && <em className="wsb-menu-site-aviso"> · {l.destino} · gravada só noutra língua</em>}
                    {dados.podeEditar && l.id != null && (
                      <button type="button" className="wsb-menu-site-apagar" disabled={aguardar} onClick={() => void apagar(l)} aria-label={`Apagar ${l.rotulo || l.destino} (posição ${l.ordem}) do menu`}>
                        Apagar
                      </button>
                    )}
                  </li>
                ))}
              </ol>
            </div>
          )}
          </div>
          {children && (
            <div className="wsb-menu-site-caixa">
              <h3 className="wsb-menu-site-caixa-titulo">Editar e / ou Publicar</h3>
              <p className="wsb-menu-site-nota">O título grande, a introdução, os blocos de texto e o SEO da página {destino}, com pré-visualização.</p>
              {children}
            </div>
          )}
        </div>
      </details>
    </section>
  )
}

/**
 * O mesmo quadro como campo de um formulário: nas páginas (Menus > Menu,
 * Sobre Nós…) usa o endereço da página; em Início e Contactos, o destino fixo.
 */
export function MenuDoSiteCampo({ destino, nome, semVisivel }: { destino?: string; nome?: string; semVisivel?: boolean }) {
  const slug = useFormFields(([f]) => f.slug?.value) as string | undefined
  const titulo = useFormFields(([f]) => f.titulo?.value) as string | undefined
  return <MenuDoSite destino={destino ?? (slug ? `/${slug}` : '')} nome={nome ?? (titulo || undefined)} semVisivel={semVisivel} />
}