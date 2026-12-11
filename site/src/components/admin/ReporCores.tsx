'use client'

import { useDocumentInfo, useForm, useFormFields } from '@payloadcms/ui'
import React, { useState } from 'react'

import { CORES_INICIAIS } from '@/globals/tema-inicial'

const CAMPOS = (['claro', 'escuro'] as const).flatMap((modo) =>
  Object.entries(CORES_INICIAIS[modo]).map(([nome, cor]) => ({ path: `${modo}.${nome}`, cor })),
)

/**
 * Definições > Tema: volta a pôr no formulário as cores iniciais do site
 * (tema-inicial.ts). Nada fica gravado até se carregar em "Guardar", e a
 * validação de contraste AA continua a aplicar-se.
 */
export function ReporCores() {
  const { dispatchFields, setModified } = useForm()
  const iguais = useFormFields(([campos]) =>
    CAMPOS.every(({ path, cor }) => String(campos[path]?.value ?? '').toLowerCase() === cor),
  )
  const [reposto, setReposto] = useState(false)
  const { hasSavePermission } = useDocumentInfo()

  // Sem permissão de gravar (Advogado, Assistente), o Tema abre só para leitura.
  if (hasSavePermission === false) return null

  const repor = () => {
    if (!window.confirm('Repor as cores iniciais do site nos dois modos? As cores atuais do formulário são substituídas.')) return
    for (const { path, cor } of CAMPOS) dispatchFields({ type: 'UPDATE', path, value: cor })
    setModified(true)
    setReposto(true)
  }

  return (
    <div className="wsb-repor-cores">
      <button type="button" className="wsb-topo-btn" onClick={repor} disabled={iguais}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5" />
        </svg>
        Repor as cores iniciais
      </button>
      <p role="status">
        {iguais
          ? reposto
            ? 'Cores iniciais repostas no formulário. Carregue em "Guardar" para as aplicar ao site.'
            : 'As cores atuais são as cores iniciais do site.'
          : 'Volta a pôr as cores iniciais do site (as do design system) nos dois modos. Só ficam gravadas depois de carregar em "Guardar".'}
      </p>
    </div>
  )
}
