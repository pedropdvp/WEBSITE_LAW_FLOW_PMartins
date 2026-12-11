'use client'

import React, { useCallback, useSyncExternalStore } from 'react'
import { useTextos } from '@/components/site/Lingua'

const KEY = 'wsb-theme'
const EVENT = 'wsb-theme-change'

function currentDark(): boolean {
  const t = document.documentElement.getAttribute('data-theme')
  if (t) return t === 'dark'
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false
}

function subscribe(onChange: () => void) {
  const mq = window.matchMedia?.('(prefers-color-scheme: dark)')
  mq?.addEventListener('change', onChange)
  window.addEventListener(EVENT, onChange)
  return () => {
    mq?.removeEventListener('change', onChange)
    window.removeEventListener(EVENT, onChange)
  }
}

/**
 * Modo claro / escuro. Na primeira visita o site abre em modo escuro (modo por
 * defeito); a escolha fica guardada no navegador. O tema é aplicado antes da
 * pintura pelo script em layout.tsx, por isso não há clarão.
 */
export function ThemeToggle() {
  const t = useTextos()
  // No servidor o estado é desconhecido (null); no navegador lê o documento.
  const dark = useSyncExternalStore<boolean | null>(subscribe, currentDark, () => null)

  const toggle = useCallback(() => {
    const next = currentDark() ? 'light' : 'dark'
    document.documentElement.setAttribute('data-theme', next)
    try {
      localStorage.setItem(KEY, next)
    } catch {
      // Navegação privada ou armazenamento bloqueado: o tema muda só nesta visita.
    }
    window.dispatchEvent(new Event(EVENT))
  }, [])

  const label =
    dark === null
      ? t.tema.alternar
      : dark
        ? t.tema.escuroAtivoMudar
        : t.tema.claroAtivoMudar

  return (
    <button
      type="button"
      className="iconbtn"
      onClick={toggle}
      aria-pressed={dark ?? undefined}
      aria-label={label}
      title={dark === null ? undefined : dark ? t.tema.escuroAtivo : t.tema.claroAtivo}
    >
      {dark ? (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
        </svg>
      )}
    </button>
  )
}
