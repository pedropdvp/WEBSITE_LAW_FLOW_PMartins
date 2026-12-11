'use client'

import { useTheme } from '@payloadcms/ui'
import React from 'react'

/**
 * Botão modo claro / modo escuro no cabeçalho do back-office, igual ao do site.
 * O back-office abre em modo escuro por defeito (ver src/proxy.ts); a escolha
 * fica guardada no cookie do Payload.
 */
export function TemaToggle() {
  const { theme, setTheme } = useTheme()
  const escuro = theme === 'dark'
  const rotulo = escuro ? 'Modo escuro ativo. Mudar para modo claro' : 'Modo claro ativo. Mudar para modo escuro'

  return (
    <button
      type="button"
      className="wsb-topo-btn wsb-tema-toggle"
      onClick={() => setTheme(escuro ? 'light' : 'dark')}
      aria-pressed={escuro}
      aria-label={rotulo}
      title={escuro ? 'Modo escuro ativo' : 'Modo claro ativo'}
    >
      {escuro ? (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
        </svg>
      )}
      <span>{escuro ? 'Claro' : 'Escuro'}</span>
    </button>
  )
}
