'use client'

import { useAuth, useConfig, useLocale } from '@payloadcms/ui'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { iniciais } from '@/lib/iniciais'
import React, { useEffect, useRef, useState } from 'react'

/**
 * Botões do topo do back-office, com a identidade da MOZAI (cartões com
 * contorno, ícone e texto curto): Local (língua do conteúdo que se edita),
 * Sair e Perfil. O botão claro/escuro é o TemaToggle. Ordem no topo:
 * Modo · Local · Sair · Perfil.
 */

const CODIGO: Record<string, string> = { pt: 'PT', en: 'EN', fr: 'FR', es: 'ES', zh: 'CHI' }

/** Língua do conteúdo que se está a editar (localização do Payload). */
export function LocalTopo() {
  const { config } = useConfig()
  const locale = useLocale()
  const router = useRouter()
  const pathname = usePathname()
  const params = useSearchParams()
  const [aberto, setAberto] = useState(false)
  const caixa = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!aberto) return
    const fora = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !caixa.current?.contains(e.target as Node)) setAberto(false)
    }
    document.addEventListener('mousedown', fora)
    document.addEventListener('keydown', fora)
    return () => {
      document.removeEventListener('mousedown', fora)
      document.removeEventListener('keydown', fora)
    }
  }, [aberto])

  const localizacao = config.localization
  if (!localizacao) return null
  // Em algumas páginas (ex.: a conta) o Payload ainda não definiu a língua: usa a por defeito.
  const atual = locale?.code ? locale : (localizacao.locales.find((l) => l.code === localizacao.defaultLocale) ?? localizacao.locales[0])
  const escolher = (code: string) => {
    const p = new URLSearchParams(params.toString())
    p.set('locale', code)
    setAberto(false)
    router.replace(`${pathname}?${p.toString()}`)
  }
  const nome = (l: { label: unknown }) => (typeof l.label === 'string' ? l.label : String((l.label as Record<string, string>)?.pt ?? ''))

  return (
    <div className="wsb-topo-local" ref={caixa}>
      <button
        type="button"
        className="wsb-topo-btn"
        aria-haspopup="listbox"
        aria-expanded={aberto}
        aria-label={`Língua do conteúdo: ${nome(atual)}. Mudar`}
        title="Língua do conteúdo que está a editar"
        onClick={() => setAberto((a) => !a)}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
        </svg>
        <span>Local: {CODIGO[atual.code] ?? atual.code.toUpperCase()}</span>
        <svg className="wsb-topo-seta" viewBox="0 0 24 24" aria-hidden="true">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
      {aberto && (
        <ul className="wsb-topo-lista" role="listbox" aria-label="Língua do conteúdo">
          {localizacao.locales.map((l) => (
            <li key={l.code}>
              <button type="button" role="option" aria-selected={l.code === atual.code} onClick={() => escolher(l.code)}>
                <span>{nome(l)}</span>
                <span className="wsb-topo-codigo">{CODIGO[l.code] ?? l.code.toUpperCase()}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

/** Termina a sessão (apaga o cookie no servidor) e volta ao ecrã de entrada. */
export function SairTopo() {
  return (
    // Ligação normal de propósito: /auth/logout é uma rota de servidor que apaga o
    // cookie e redireciona; um <Link> tentaria navegar sem recarregar.
    // eslint-disable-next-line @next/next/no-html-link-for-pages
    <a href="/auth/logout" className="wsb-topo-btn wsb-topo-sair" title="Terminar sessão">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l5-5-5-5M15 12H4" />
      </svg>
      <span>Sair</span>
    </a>
  )
}


/**
 * Perfil: o "avatar" do Payload (o topo envolve-o na ligação para a conta).
 * Iniciais e a palavra Perfil, sem fotografias de serviços externos (RGPD).
 */
export function PerfilTopo() {
  const { user } = useAuth()
  const nome = (user as { nome?: string; email?: string } | null)?.nome || user?.email || ''
  return (
    <span className="wsb-topo-btn wsb-topo-perfil" title={nome ? `O meu perfil (${nome})` : 'O meu perfil'}>
      <span className="wsb-avatar wsb-avatar--pequeno" aria-hidden="true">
        {nome ? iniciais(nome) : '?'}
      </span>
      <span>Perfil</span>
    </span>
  )
}
