import type { Payload } from 'payload'
import React from 'react'

import { lawflowEscritorio } from '@/auth/lawflow-escritorio'
import { env } from '@/lib/env'
import { estadoLawflow } from '@/lib/lawflow-estado'

const RESUMO = {
  desligado: 'Desligado: este website não usa o CRM nem o ERP (é o estado de uma base nova).',
  incompleto: 'Incompleto: falta configurar uma parte. Siga o guia «Ligar um novo escritório».',
  ligado: 'Ligado: o login único, os menus CRM e ERP e os pedidos do site estão prontos.',
} as const

/**
 * Plataforma > Plano e funcionalidades > CRM e ERP (LawFlow): o estado da ligação, só de leitura
 * (plano CRM/ERP, fase 6). Componente de servidor: as variáveis nunca chegam ao navegador e só se
 * mostra «Pronto» ou o que falta. O escritório é o que está gravado; depois de o mudar, grave e
 * volte a abrir a página.
 */
export async function EstadoLawflow({ payload }: { payload: Payload }) {
  const { estado, verificacoes } = estadoLawflow(env.lawflow, await lawflowEscritorio(payload))
  return (
    <section className={`wsb-estado-lawflow wsb-estado-lawflow--${estado}`} aria-labelledby="wsb-estado-lawflow-titulo">
      <h3 id="wsb-estado-lawflow-titulo">Estado da ligação</h3>
      <p>{RESUMO[estado]}</p>
      <ul>
        {verificacoes.map((v) => (
          <li key={v.chave} className={v.ok ? 'wsb-estado-lawflow__ok' : 'wsb-estado-lawflow__falta'}>
            <span>{v.rotulo}</span>
            <strong>{v.ok ? 'Pronto' : `Falta: ${v.falta.join(', ')}`}</strong>
          </li>
        ))}
      </ul>
      <p className="wsb-estado-lawflow__nota">Os valores ficam no servidor e nunca aparecem aqui.</p>
    </section>
  )
}
