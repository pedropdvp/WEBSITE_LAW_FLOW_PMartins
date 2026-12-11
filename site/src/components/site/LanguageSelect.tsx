'use client'

import React, { useEffect, useId, useRef, useState } from 'react'

import { fmt } from '@/i18n/site'

import { useTextos } from './Lingua'

export type Lang = {
  code: 'PT' | 'EN' | 'FR' | 'ES' | 'CHI'
  nome: string
  /** Nome na língua da página, para o leitor de ecrã ("Inglês, brevemente disponível"). */
  nomePT: string
  ativo: boolean
  /** Língua da página atual. */
  atual?: boolean
  /** A mesma página nesta língua (lib/rotas.ts). */
  href?: string
  hreflang?: string
}

/**
 * Seletor PT · EN · FR · ES · CHI. Só as línguas ativas são escolhíveis e levam
 * à mesma página nessa língua; as outras aparecem a cinza com "Brevemente" ao
 * passar o rato, ao focar ou ao tocar, com aria-disabled. Fecha com Esc, com
 * clique fora e navega com as setas. Sem cookie nem redirecionamento automático:
 * a língua é a do endereço.
 */
export function LanguageSelect({ langs }: { langs: Lang[] }) {
  const t = useTextos().linguas
  const [open, setOpen] = useState(false)
  const [aviso, setAviso] = useState('')
  const [tocado, setTocado] = useState<string | null>(null)
  const root = useRef<HTMLDivElement>(null)
  const btn = useRef<HTMLButtonElement>(null)
  const listId = useId()
  const atual = langs.find((l) => l.atual) ?? langs.find((l) => l.code === 'PT') ?? langs[0]

  useEffect(() => {
    if (!open) return
    const onDoc = (e: MouseEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onDoc)
    root.current?.querySelector<HTMLButtonElement>('li button')?.focus()
    return () => document.removeEventListener('mousedown', onDoc)
  }, [open])

  const items = () => Array.from(root.current?.querySelectorAll<HTMLButtonElement>('li button') ?? [])

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      setOpen(false)
      btn.current?.focus()
      return
    }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      const list = items()
      const i = list.indexOf(document.activeElement as HTMLButtonElement)
      const next = e.key === 'ArrowDown' ? (i + 1) % list.length : (i - 1 + list.length) % list.length
      list[next]?.focus()
    }
  }

  const escolher = (l: Lang) => {
    if (!l.ativo) {
      setTocado(l.code)
      setAviso(fmt(t.brevementeDisponivel, { lingua: l.nomePT }))
      window.setTimeout(() => setTocado((c) => (c === l.code ? null : c)), 1600)
      return
    }
    setOpen(false)
    if (l.code === atual.code || !l.href) {
      btn.current?.focus()
      return
    }
    // Página nova completa: muda a língua do documento (<html lang>), os menus e o rodapé.
    window.location.assign(l.href)
  }

  return (
    <div className="lang" ref={root} onKeyDown={onKeyDown}>
      <button
        ref={btn}
        type="button"
        className="langbtn"
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={fmt(t.seletor, { lingua: atual.nomePT })}
        onClick={() => setOpen((o) => !o)}
      >
        {atual.code}
        <svg viewBox="0 0 12 12" aria-hidden="true">
          <path d="m3 4.5 3 3 3-3" />
        </svg>
      </button>
      <ul className="langlist" id={listId} hidden={!open}>
        {langs.map((l) => (
          <li key={l.code}>
            <button
              type="button"
              className={tocado === l.code ? 'tapped' : undefined}
              aria-current={l.code === atual.code ? 'true' : undefined}
              aria-disabled={l.ativo ? undefined : 'true'}
              aria-label={l.code === atual.code ? fmt(t.linguaAtual, { lingua: l.nomePT }) : l.ativo ? l.nomePT : fmt(t.brevementeDisponivel, { lingua: l.nomePT })}
              onClick={() => escolher(l)}
            >
              <span>
                <strong>{l.code}</strong> · {l.nome}
              </span>
              <span className={l.ativo ? 'soon on' : 'soon'}>{l.code === atual.code ? t.atual : l.ativo ? t.disponivel : t.brevemente}</span>
            </button>
          </li>
        ))}
      </ul>
      <span className="sr" role="status" aria-live="polite">
        {aviso}
      </span>
    </div>
  )
}
