'use client'

import type { DefaultCellComponentProps } from 'payload'
import React from 'react'

/** Coluna "Visível" das listas do back-office: "Sim" ou "Não" (registos antigos sem valor contam como Sim). */
export function VisivelCell({ cellData }: DefaultCellComponentProps) {
  const visivel = cellData !== false
  return (
    <span
      style={{
        display: 'inline-block',
        padding: '2px 8px',
        borderRadius: 4,
        fontSize: 13,
        border: '1px solid var(--theme-elevation-150)',
        color: visivel ? 'var(--theme-text)' : 'var(--theme-elevation-500)',
      }}
    >
      {visivel ? 'Sim' : 'Não'}
    </span>
  )
}
