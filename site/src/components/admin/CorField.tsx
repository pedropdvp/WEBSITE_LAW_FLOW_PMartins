'use client'

import { FieldDescription, FieldError, FieldLabel, useDocumentInfo, useField } from '@payloadcms/ui'
import type { TextFieldClientComponent } from 'payload'
import React from 'react'

/**
 * Paleta ao estilo do Word: cores da marca (tokens do design system),
 * cinzentos e cores padrão. Qualquer outra cor escolhe-se no seletor do
 * sistema ou escreve-se em hexadecimal; a validação de contraste continua no
 * servidor.
 */
const PALETA: { nome: string; cores: [string, string][] }[] = [
  {
    nome: 'Cores da marca',
    cores: [
      ['#131313', 'Negro da barra do topo'],
      ['#0d1624', 'Azul-noite'],
      ['#141d32', 'Azul-marinho profundo'],
      ['#202d4b', 'Azul-marinho'],
      ['#5a4316', 'Bronze escuro'],
      ['#9b7e4b', 'Bronze'],
      ['#c4a66e', 'Bronze claro'],
      ['#f4f1ea', 'Areia'],
      ['#f8f9fa', 'Branco-gelo'],
      ['#ffffff', 'Branco'],
    ],
  },
  {
    nome: 'Cinzentos',
    cores: [
      ['#000000', 'Preto'],
      ['#1f1f1f', 'Cinzento 90%'],
      ['#374151', 'Cinzento 75%'],
      ['#4b5563', 'Cinzento 65%'],
      ['#6b7280', 'Cinzento 50%'],
      ['#9ca3af', 'Cinzento 35%'],
      ['#c5cad6', 'Cinzento-azulado claro'],
      ['#d1d5db', 'Cinzento claro'],
      ['#e5e7eb', 'Cinzento 10%'],
      ['#f3f4f6', 'Cinzento 5%'],
    ],
  },
  {
    nome: 'Cores padrão',
    cores: [
      ['#c00000', 'Vermelho escuro'],
      ['#ff0000', 'Vermelho'],
      ['#ffc000', 'Laranja'],
      ['#ffff00', 'Amarelo'],
      ['#92d050', 'Verde claro'],
      ['#00b050', 'Verde'],
      ['#00b0f0', 'Azul claro'],
      ['#0070c0', 'Azul'],
      ['#002060', 'Azul escuro'],
      ['#7030a0', 'Roxo'],
    ],
  },
]

/** O seletor nativo só aceita #rrggbb. */
function seisDigitos(v: string | undefined): string {
  if (!v) return '#000000'
  if (/^#[0-9a-f]{6}$/i.test(v)) return v.toLowerCase()
  if (/^#[0-9a-f]{3}$/i.test(v))
    return `#${[...v.slice(1)].map((c) => c + c).join('')}`.toLowerCase()
  return '#000000'
}

export const CorField: TextFieldClientComponent = ({ field, path, readOnly }) => {
  const { value, setValue, showError, disabled } = useField<string>({ path })
  // Sem permissão de gravar (Advogado, Assistente), a cor só se vê: nada se altera.
  const { hasSavePermission } = useDocumentInfo()
  const soLeitura = Boolean(readOnly || hasSavePermission === false)
  const bloqueado = soLeitura || disabled
  const atual = typeof value === 'string' ? value.toLowerCase() : ''
  const id = `campo-${path.replace(/\W/g, '-')}`

  return (
    <div className="field-type text" style={{ marginBottom: 'var(--spacing-field, 24px)' }}>
      <FieldLabel label={field.label} path={path} required={field.required} htmlFor={id} />
      <FieldError path={path} showError={showError} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <input
          type="color"
          value={seisDigitos(atual)}
          onChange={(e) => setValue(e.target.value)}
          disabled={bloqueado}
          aria-label={`${typeof field.label === 'string' ? field.label : 'Cor'}: escolher no seletor de cores`}
          style={{
            width: 44,
            height: 40,
            padding: 2,
            border: '1px solid var(--theme-elevation-250)',
            borderRadius: 4,
            background: 'none',
            cursor: bloqueado ? 'not-allowed' : 'pointer',
          }}
        />
        <input
          id={id}
          type="text"
          value={typeof value === 'string' ? value : ''}
          onChange={(e) => setValue(e.target.value.trim())}
          readOnly={bloqueado}
          aria-readonly={bloqueado || undefined}
          placeholder="#rrggbb"
          spellCheck={false}
          style={{
            width: 120,
            height: 40,
            padding: '0 10px',
            fontFamily: 'monospace',
            border: '1px solid var(--theme-elevation-250)',
            borderRadius: 4,
            background: 'var(--theme-input-bg)',
            color: 'var(--theme-text)',
          }}
        />
        {/* Campos opcionais: vazio = cor do tema. */}
        {!field.required && atual && !soLeitura && (
          <button
            type="button"
            onClick={() => setValue('')}
            style={{
              height: 40,
              padding: '0 12px',
              border: '1px solid var(--theme-elevation-250)',
              borderRadius: 4,
              background: 'none',
              color: 'var(--theme-text)',
              cursor: 'pointer',
            }}
          >
            Usar a cor do tema
          </button>
        )}
      </div>
      {!soLeitura && PALETA.map((grupo) => (
        <div key={grupo.nome} style={{ marginTop: 10 }}>
          <div style={{ fontSize: 12, marginBottom: 4, color: 'var(--theme-elevation-800)' }}>
            {grupo.nome}
          </div>
          <div
            role="group"
            aria-label={grupo.nome}
            style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}
          >
            {grupo.cores.map(([hex, nome]) => {
              const escolhida = atual === hex
              return (
                <button
                  key={hex}
                  type="button"
                  onClick={() => setValue(hex)}
                  title={`${nome} (${hex})`}
                  aria-label={`${nome}, ${hex}`}
                  aria-pressed={escolhida}
                  style={{
                    width: 26,
                    height: 26,
                    padding: 0,
                    background: hex,
                    border: escolhida
                      ? '2px solid var(--theme-text)'
                      : '1px solid var(--theme-elevation-250)',
                    outline: escolhida ? '2px solid var(--theme-bg)' : 'none',
                    outlineOffset: -4,
                    borderRadius: 3,
                    cursor: 'pointer',
                  }}
                />
              )
            })}
          </div>
        </div>
      ))}
      <FieldDescription description={field.admin?.description} path={path} />
    </div>
  )
}
