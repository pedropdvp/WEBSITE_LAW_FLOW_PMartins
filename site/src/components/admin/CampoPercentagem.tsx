'use client'

import { FieldDescription, FieldError, FieldLabel, useDocumentInfo, useField } from '@payloadcms/ui'
import type { NumberFieldClientComponent } from 'payload'
import React from 'react'

/**
 * Percentagem com deslizador e caixa numérica lado a lado (transparência da
 * barra, véus do fundo). Os limites e o passo vêm do próprio campo (min, max,
 * admin.step); a validação continua no servidor.
 */
export const CampoPercentagem: NumberFieldClientComponent = ({ field, path, readOnly }) => {
  const { value, setValue, showError, disabled } = useField<number>({ path })
  const { hasSavePermission } = useDocumentInfo()
  const bloqueado = Boolean(readOnly || hasSavePermission === false || disabled)
  const min = typeof field.min === 'number' ? field.min : 0
  const max = typeof field.max === 'number' ? field.max : 100
  const passo = typeof field.admin?.step === 'number' ? field.admin.step : 5
  const atual = typeof value === 'number' && Number.isFinite(value) ? value : min
  const id = `campo-${path.replace(/\W/g, '-')}`
  const rotulo = typeof field.label === 'string' ? field.label : 'Percentagem'
  const limitar = (n: number) => Math.min(max, Math.max(min, Math.round(n)))

  return (
    <div className="field-type number" style={{ marginBottom: 'var(--spacing-field, 24px)', flex: '1 1 auto' }}>
      <FieldLabel label={field.label} path={path} required={field.required} htmlFor={id} />
      <FieldError path={path} showError={showError} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <input
          type="range"
          min={min}
          max={max}
          step={passo}
          value={atual}
          onChange={(e) => setValue(limitar(Number(e.target.value)))}
          disabled={bloqueado}
          aria-label={`${rotulo}: deslizador`}
          aria-valuetext={`${atual}%`}
          style={{ flex: '1 1 auto', minWidth: 120, height: 44, accentColor: 'var(--theme-text)', cursor: bloqueado ? 'not-allowed' : 'pointer' }}
        />
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
          <input
            id={id}
            type="number"
            min={min}
            max={max}
            step={passo}
            value={atual}
            onChange={(e) => e.target.value !== '' && setValue(limitar(Number(e.target.value)))}
            readOnly={bloqueado}
            aria-readonly={bloqueado || undefined}
            style={{
              width: 76,
              height: 40,
              padding: '0 8px',
              border: '1px solid var(--theme-elevation-250)',
              borderRadius: 4,
              background: 'var(--theme-input-bg)',
              color: 'var(--theme-text)',
            }}
          />
          <span aria-hidden="true">%</span>
        </span>
      </div>
      <FieldDescription description={field.admin?.description} path={path} />
    </div>
  )
}
