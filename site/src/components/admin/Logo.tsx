import type { Payload } from 'payload'
import React from 'react'

import { logotipos, type FonteLogo } from '@/lib/logotipo'

/** Ficheiros de exemplo da base, usados enquanto não houver logotipo em Início → Cabeçalho. */
const ALT_BASE = 'Escritório Exemplo, Sociedade de Advogados'
const CLARO_BASE: FonteLogo = { tipo: 'imagem', url: '/brand/logotipo-exemplo.png', alt: ALT_BASE }
const ESCURO_BASE: FonteLogo = { tipo: 'imagem', url: '/brand/logotipo-exemplo-invertido.png', alt: ALT_BASE }

function Ficheiro({ fonte, classe }: { fonte: FonteLogo; classe: string }) {
  if (fonte.tipo === 'video') {
    // Toca uma vez, sem som, e fica no último fotograma.
    return <video className={classe} src={fonte.url} autoPlay muted playsInline aria-label={fonte.alt} />
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img className={classe} src={fonte.url} alt={fonte.alt} />
}

/**
 * Logotipo no ecrã de login do painel. Vem de Menus > Início → Cabeçalho (o
 * mesmo do site): o do modo claro no tema claro do painel e o do modo escuro no
 * tema escuro (o painel marca o tema em <html data-theme>; regras em custom.scss).
 * Ficheiros oficiais, sem alterações (um GIF anima por si). Sem versão para o
 * modo escuro, a do modo claro assenta numa placa branca. Sem logotipo (base
 * nova ou erro de leitura), usa os ficheiros de exemplo.
 */
export default async function Logo({ payload }: { payload?: Payload }) {
  let claro: FonteLogo | null = CLARO_BASE
  let escuro: FonteLogo | null = ESCURO_BASE
  try {
    if (payload) {
      const [marca, inicio] = await Promise.all([
        payload.findGlobal({ slug: 'marca', depth: 0 }),
        payload.findGlobal({ slug: 'inicio', depth: 1 }),
      ])
      const l = logotipos(inicio, marca?.nome || ALT_BASE)
      if (l.claro || l.escuro) {
        claro = l.claro ?? l.escuro
        escuro = l.claro && l.escuro && l.escuro.url !== l.claro.url ? l.escuro : null
      }
    }
  } catch {
    // Sem base de dados, o ecrã de login continua a mostrar o logotipo de exemplo.
  }

  return (
    <span className={escuro ? 'wsb-logo' : 'wsb-logo wsb-logo--placa'}>
      {claro && <Ficheiro fonte={claro} classe="wsb-logo-claro" />}
      {escuro && <Ficheiro fonte={escuro} classe="wsb-logo-escuro" />}
    </span>
  )
}
