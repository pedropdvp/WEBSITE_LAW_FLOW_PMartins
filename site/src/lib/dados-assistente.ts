/**
 * Dados do Assistente "Encontre o advogado certo" e do pré-agendamento: as
 * áreas visíveis, os advogados visíveis responsáveis por cada uma e as formas
 * de atendimento (cada escritório visível e a videochamada).
 */
import { cache } from 'react'

import type { AreaAssistente, OpcaoAtendimento } from '@/components/site/AssistenteAdvogado'

import { fmt } from '@/i18n/site'

import { getAreas, getEquipa, getEscritorios, getTextos } from './site-data'

const idDe = (v: unknown) => (v && typeof v === 'object' ? (v as { id: number | string }).id : (v as number | string | null))

export const getDadosAssistente = cache(async (): Promise<{ areas: AreaAssistente[]; atendimento: OpcaoAtendimento[] }> => {
  const [areas, equipa, escritorios, t] = await Promise.all([getAreas(), getEquipa(), getEscritorios(), getTextos()])
  return {
    areas: areas.map((a) => {
      const ids = new Set((a.responsaveis ?? []).map(idDe))
      return {
        id: a.id,
        nome: a.nome ?? '',
        curto: a.curto || a.nome || '',
        slug: a.slug ?? '',
        advogados: equipa
          .filter((p) => ids.has(p.id))
          .map((p) => ({ id: p.id, nome: p.nome ?? '', slug: p.slug ?? '', cargo: p.cargo ?? null, escritorios: (p.escritorios ?? []).map(idDe).filter((e): e is number | string => e != null) })),
      }
    }),
    // O valor de cada opção é o endereço (slug) do escritório, ou 'video'; um escritório novo entra logo.
    atendimento: [
      ...escritorios.filter((e) => e.slug && e.slug !== 'video').map((e) => ({ valor: e.slug ?? '', rotulo: e.rotuloAtendimento?.trim() || fmt(t.assistente.emEscritorio, { nome: e.nome ?? '' }), escritorio: e.id })),
      { valor: 'video', rotulo: t.assistente.porVideochamada, escritorio: null },
    ],
  }
})
