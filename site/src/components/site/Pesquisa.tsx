'use client'

import Link from '@/components/site/Link'
import { useCaminho } from '@/components/site/Lingua'
import { useRouter } from 'next/navigation'
import React, { useCallback, useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from 'react'

import type { ItemPesquisa } from '@/lib/site-data'
import { useTextos } from '@/components/site/Lingua'
import { fmt } from '@/i18n/site'

/** Evento para abrir a pesquisa a partir de outros sítios (menu móvel, 404). */
export const ABRIR_PESQUISA = 'wsb-abrir-pesquisa'

const semSubscricao = () => () => {}

const GRUPOS: ItemPesquisa['grupo'][] = ['Áreas de prática', 'Advogados', 'Artigos', 'Páginas']

const normalizar = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()

/** Distância de edição curta (Levenshtein), para aceitar erros de escrita. */
function distancia(a: string, b: string): number {
  if (Math.abs(a.length - b.length) > 2) return 9
  const m: number[][] = Array.from({ length: b.length + 1 }, (_, i) => [i])
  for (let j = 0; j <= a.length; j++) m[0][j] = j
  for (let i = 1; i <= b.length; i++)
    for (let j = 1; j <= a.length; j++)
      m[i][j] = Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + (b[i - 1] === a[j - 1] ? 0 : 1))
  return m[b.length][a.length]
}

/** Cada palavra da pesquisa tem de aparecer no item, com tolerância a erros nas palavras de 4+ letras. */
export function corresponde(item: Pick<ItemPesquisa, 'titulo' | 'texto'>, q: string): boolean {
  const texto = normalizar(`${item.titulo} ${item.texto}`)
  const palavras = texto.split(/[^a-z0-9]+/).filter(Boolean)
  return normalizar(q)
    .split(/\s+/)
    .filter(Boolean)
    .every((t) => {
      if (texto.includes(t)) return true
      if (t.length < 4) return false
      return palavras.some((w) => distancia(t, w.slice(0, t.length + 1)) <= 1 || distancia(t, w) <= Math.max(1, Math.floor(t.length / 5)))
    })
}

/**
 * Pesquisa do topo: botão "Pesquisar" (Ctrl/Cmd + K em qualquer página),
 * resultados agrupados, tolerante a erros de escrita, navegação por teclado
 * (setas, Enter, Escape). Janela modal nativa (<dialog>): o foco fica lá dentro
 * e volta ao botão ao fechar.
 */
export function Pesquisa({ itens }: { itens: ItemPesquisa[] }) {
  const t = useTextos()
  const nomeGrupo: Record<ItemPesquisa['grupo'], string> = {
    'Áreas de prática': t.pesquisa.grupoAreas,
    Advogados: t.pesquisa.grupoAdvogados,
    Artigos: t.pesquisa.grupoArtigos,
    Páginas: t.pesquisa.grupoPaginas,
  }
  const router = useRouter()
  const caminho = useCaminho()
  const dialogo = useRef<HTMLDialogElement>(null)
  const campo = useRef<HTMLInputElement>(null)
  const [q, setQ] = useState('')
  const [sel, setSel] = useState(0)
  // Atalho mostrado conforme o sistema (⌘ K no Mac, Ctrl K nos outros).
  const mac = useSyncExternalStore(semSubscricao, () => /Mac|iPhone|iPad/.test(navigator.platform), () => false)
  const idLista = useId()

  const resultados = useMemo(() => {
    const lista = q.trim() ? itens.filter((i) => corresponde(i, q)) : itens.filter((i) => i.grupo !== 'Artigos' && (i.grupo !== 'Páginas' || i.inicial)).slice(0, 12)
    return GRUPOS.flatMap((g) => lista.filter((i) => i.grupo === g))
  }, [itens, q])

  const abrir = useCallback(() => {
    const d = dialogo.current
    if (!d || d.open) return
    setQ('')
    setSel(0)
    d.showModal()
    campo.current?.focus()
  }, [])
  const fechar = useCallback(() => dialogo.current?.close(), [])
  const ir = useCallback(
    (href: string) => {
      fechar()
      router.push(caminho(href))
    },
    [fechar, router, caminho],
  )

  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        if (dialogo.current?.open) fechar()
        else abrir()
      }
    }
    window.addEventListener('keydown', tecla)
    window.addEventListener(ABRIR_PESQUISA, abrir)
    return () => {
      window.removeEventListener('keydown', tecla)
      window.removeEventListener(ABRIR_PESQUISA, abrir)
    }
  }, [abrir, fechar])

  const teclas = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      const n = resultados.length
      if (n) setSel((s) => (s + (e.key === 'ArrowDown' ? 1 : n - 1)) % n)
    } else if (e.key === 'Enter' && resultados[sel]) {
      e.preventDefault()
      ir(resultados[sel].href)
    }
  }

  let indice = -1
  return (
    <>
      <button
        type="button"
        className="searchbtn"
        onClick={abrir}
        aria-label={t.menu.pesquisar}
        aria-keyshortcuts="Control+K Meta+K"
        title={fmt(t.pesquisa.atalho, { atalho: mac ? '⌘ K' : 'Ctrl K' })}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
      </button>
      <dialog
        ref={dialogo}
        className="pesquisa"
        aria-label={t.menu.pesquisar}
        onClick={(e) => e.target === dialogo.current && fechar()}
      >
        <div className="pesquisa-caixa">
          <div className="sbar">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <label className="sr" htmlFor={`${idLista}-q`}>
              {t.pesquisa.titulo}
            </label>
            <input
              ref={campo}
              id={`${idLista}-q`}
              type="search"
              placeholder={t.pesquisa.placeholder}
              autoComplete="off"
              role="combobox"
              aria-expanded="true"
              aria-controls={idLista}
              aria-activedescendant={resultados[sel] ? `${idLista}-${sel}` : undefined}
              value={q}
              onChange={(e) => {
                setQ(e.target.value)
                setSel(0)
              }}
              onKeyDown={teclas}
            />
            <button type="button" className="iconbtn" onClick={fechar} aria-label={t.pesquisa.fechar}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          </div>
          <div className="resultados" id={idLista} role="listbox" aria-label={t.pesquisa.resultados}>
            {resultados.length === 0 ? (
              <p className="nenhum">
                {fmt(t.pesquisa.semResultados, { q })}{' '}
                <Link href="/contactos" onClick={fechar}>
                  {t.pesquisa.contacteEscritorio}
                </Link>
                .
              </p>
            ) : (
              GRUPOS.map((g) => {
                const doGrupo = resultados.filter((i) => i.grupo === g)
                if (!doGrupo.length) return null
                return (
                  <div key={g} role="group" aria-label={nomeGrupo[g]}>
                    <h3>{nomeGrupo[g]}</h3>
                    {doGrupo.map((i) => {
                      indice++
                      const n = indice
                      return (
                        <a
                          key={`${i.href}|${i.titulo}`}
                          id={`${idLista}-${n}`}
                          role="option"
                          aria-selected={n === sel}
                          className={n === sel ? 'sel' : undefined}
                          href={caminho(i.href)}
                          onMouseMove={() => setSel(n)}
                          onClick={(e) => {
                            e.preventDefault()
                            ir(i.href)
                          }}
                        >
                          {i.titulo}
                          <span>{i.sub}</span>
                        </a>
                      )
                    })}
                  </div>
                )
              })
            )}
          </div>
        </div>
      </dialog>
    </>
  )
}
