'use client'

import { FieldDescription, FieldLabel, useField, useLocale } from '@payloadcms/ui'
import type { TextFieldClientComponent } from 'payload'
import React, { useEffect, useState } from 'react'

type Opcao = { id: string; nome: string; texto: string }

/**
 * «Botão» das chamadas para ação (Páginas › Blocos): o botão próprio do bloco ou um dos botões
 * criados em Definições › Botões. Guarda o id da linha do botão; eliminado, o site volta ao do bloco.
 */
export const EscolherBotao: TextFieldClientComponent = ({ field, path: caminho }) => {
  const { path, setValue, value } = useField<string>({ potentiallyStalePath: caminho })
  const { code: locale } = useLocale()
  const [opcoes, setOpcoes] = useState<Opcao[] | null>(null)

  useEffect(() => {
    let vivo = true
    fetch(`/api/globals/botoes?depth=0&locale=${encodeURIComponent(locale)}&fallback-locale=pt`, { credentials: 'include' })
      .then((r) => (r.ok ? r.json() : null))
      .then((g: { personalizados?: { id?: string; nome?: string; texto?: string }[] } | null) => {
        if (!vivo) return
        setOpcoes((g?.personalizados ?? []).filter((p) => p.id).map((p) => ({ id: p.id as string, nome: p.nome ?? 'Botão', texto: p.texto ?? '' })))
      })
      .catch(() => vivo && setOpcoes([]))
    return () => {
      vivo = false
    }
  }, [locale])

  const id = `field-${path.replace(/\./g, '__')}`
  const atual = typeof value === 'string' ? value : ''
  const eliminado = Boolean(atual && opcoes && !opcoes.some((o) => o.id === atual))

  return (
    <div className="field-type select wsb-escolher-botao">
      <FieldLabel htmlFor={id} label={field.label || 'Botão'} path={path} />
      <select id={id} value={atual} onChange={(e) => setValue(e.target.value || null)} disabled={opcoes === null}>
        <option value="">O botão do bloco (texto e ligação abaixo)</option>
        {eliminado && <option value={atual}>Botão eliminado: mostra o botão do bloco</option>}
        {(opcoes ?? []).map((o) => (
          <option key={o.id} value={o.id}>
            {o.texto ? `${o.nome} («${o.texto}»)` : o.nome}
          </option>
        ))}
      </select>
      <FieldDescription
        path={path}
        description={
          opcoes && opcoes.length === 0
            ? 'Ainda não há botões criados. Crie-os em Definições › Botões › Adicionar um botão.'
            : 'Os botões criados em Definições › Botões, com o texto, a ligação e o estilo de lá.'
        }
      />
    </div>
  )
}
