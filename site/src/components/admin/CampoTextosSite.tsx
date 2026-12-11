'use client'

import { useField, useLocale } from '@payloadcms/ui'
import React from 'react'

import { TEXTOS } from '@/i18n/site'
import { textosPT } from '@/i18n/site/pt'
import { ehLingua, LINGUA_BASE } from '@/lib/rotas'

type Seccao = keyof typeof textosPT
const NOMES: Record<string, string> = { pt: 'português', en: 'inglês', fr: 'francês', es: 'espanhol', zh: 'chinês' }

/**
 * Definições › Textos do site: um campo por texto de uma secção, na língua
 * escolhida no topo do back-office. Guarda só os textos alterados (um objeto
 * por secção e por língua); vazio, vale o texto por omissão, que aparece
 * dentro do campo e por baixo dele.
 */
export function CampoTextosSite({ path, seccao }: { path: string; seccao: Seccao }) {
  const { value, setValue } = useField<Record<string, string> | null>({ path })
  const { code } = useLocale()
  const lingua = ehLingua(code) ? code : LINGUA_BASE
  const padrao = TEXTOS[lingua][seccao] as Record<string, string>
  const atual = (value && typeof value === 'object' && !Array.isArray(value) ? value : {}) as Record<string, string>

  const mudar = (chave: string, texto: string) => {
    const novo = { ...atual }
    if (texto.trim()) novo[chave] = texto
    else delete novo[chave]
    setValue(Object.keys(novo).length ? novo : null)
  }

  return (
    <div className="wsb-textos-site">
      {Object.entries(textosPT[seccao] as Record<string, string>).map(([chave, pt]) => {
        const id = `${path}-${chave}`
        const longo = pt.length > 90
        const comum = {
          id,
          name: id,
          value: atual[chave] ?? '',
          placeholder: padrao[chave],
          onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => mudar(chave, e.target.value),
        }
        return (
          <div key={chave} className={`field-type ${longo ? 'textarea' : 'text'}`}>
            <label className="field-label" htmlFor={id}>
              {pt}
            </label>
            <div className="field-type__wrap">{longo ? <textarea {...comum} rows={3} /> : <input type="text" {...comum} />}</div>
            <div className="field-description">
              Vazio: «{padrao[chave]}» (texto por omissão em {NOMES[lingua]}).
            </div>
          </div>
        )
      })}
    </div>
  )
}
