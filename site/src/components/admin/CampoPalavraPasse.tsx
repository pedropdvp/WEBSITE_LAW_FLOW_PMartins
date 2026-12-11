'use client'

import { FieldDescription, FieldError, FieldLabel, useField } from '@payloadcms/ui'
import type { TextFieldClientComponent } from 'payload'
import React from 'react'

/** O mesmo valor de globals/Emails.ts (PALAVRA_PASSE_GUARDADA); repetido para não levar código do servidor ao navegador. */
const GUARDADA = '⁣guardada⁣'

/**
 * Palavra-passe do SMTP: o painel só sabe se há uma guardada, nunca qual é.
 * Escrever substitui-a; «Apagar» tira-a.
 */
export const CampoPalavraPasse: TextFieldClientComponent = ({ field, path, readOnly }) => {
  const { value, setValue, showError } = useField<string>({ path })
  const id = `campo-${path.replace(/\W/g, '-')}`
  // Havia uma guardada (e ninguém carregou em «Apagar»): escrever e apagar o texto volta a mantê-la.
  const [tinha, setTinha] = React.useState(value === GUARDADA)
  // Depois de gravar uma nova, o servidor devolve a marca: passa a haver uma guardada.
  if (value === GUARDADA && !tinha) setTinha(true)
  const guardada = tinha && (value === GUARDADA || !value)
  const descricao = field.admin?.description

  return (
    <div className="field-type text" style={{ flex: '1 1 auto', marginBottom: 'var(--spacing-field, 24px)' }}>
      <FieldLabel label={field.label} path={path} required={field.required} htmlFor={id} />
      <FieldError path={path} showError={showError} />
      <div style={{ display: 'flex', gap: 8 }}>
        <input
          id={id}
          type="password"
          autoComplete="new-password"
          spellCheck={false}
          disabled={readOnly}
          value={value === GUARDADA ? '' : (value ?? '')}
          placeholder={guardada ? 'Guardada (escreva para a substituir)' : tinha ? '' : 'Por definir'}
          onChange={(e) => setValue(e.target.value || (tinha ? GUARDADA : ''))}
          style={{
            flex: 1,
            height: 40,
            padding: '0 10px',
            border: '1px solid var(--theme-elevation-250)',
            borderRadius: 4,
            background: 'var(--theme-input-bg)',
            color: 'var(--theme-text)',
          }}
        />
        {guardada && !readOnly && (
          <button
            type="button"
            onClick={() => {
              setTinha(false)
              setValue('')
            }}
            style={{
              height: 40,
              minWidth: 44,
              padding: '0 12px',
              border: '1px solid var(--theme-elevation-250)',
              borderRadius: 4,
              background: 'none',
              color: 'var(--theme-text)',
              cursor: 'pointer',
            }}
          >
            Apagar
          </button>
        )}
      </div>
      {typeof descricao === 'string' && <FieldDescription description={descricao} path={path} />}
    </div>
  )
}
