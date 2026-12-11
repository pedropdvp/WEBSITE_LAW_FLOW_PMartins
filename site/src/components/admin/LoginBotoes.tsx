'use client'

import { useSearchParams } from 'next/navigation'
import React from 'react'

import { LOGIN_MESSAGES } from '@/auth/link'

const botao: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 10,
  minHeight: 48,
  padding: '0 20px',
  borderRadius: 4,
  fontWeight: 500,
  fontSize: 15,
  textDecoration: 'none',
}

/**
 * Ecrã de login do painel: "Entrar com LawFlow" (um só login com o CRM/ERP, plano
 * CRM/ERP fase 3), "Entrar com Google" (contas Gmail do escritório) e "Entrar com
 * Microsoft", cada um só quando está configurado (LoginSSO.tsx), e
 * as mensagens de erro. Sem nenhum configurado, fica o email e palavra-passe
 * (só em desenvolvimento e na pré-produção).
 */
export function LoginBotoes({ google, microsoft, lawflow = false }: { google: boolean; microsoft: boolean; lawflow?: boolean }) {
  const params = useSearchParams()
  const erro = params.get('erro')
  const saiu = params.get('saiu')
  const returnTo = encodeURIComponent(params.get('redirect') ?? '/admin')
  const message = erro ? (LOGIN_MESSAGES[erro] ?? LOGIN_MESSAGES.token) : saiu ? LOGIN_MESSAGES.saiu : null

  if (!message && !google && !microsoft && !lawflow) return null

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginBottom: 24 }}>
      {message && (
        <div
          role={erro ? 'alert' : 'status'}
          style={{
            padding: '12px 14px',
            borderRadius: 4,
            border: `1px solid ${erro ? 'var(--theme-error-500)' : 'var(--theme-elevation-200)'}`,
            background: erro ? 'var(--theme-error-50)' : 'var(--theme-elevation-50)',
            color: 'var(--theme-text)',
            fontSize: 14,
            lineHeight: '20px',
          }}
        >
          {message}
        </div>
      )}
      {lawflow && (
        <a href={`/auth/lawflow?returnTo=${returnTo}`} style={{ ...botao, background: '#4f46e5', color: '#ffffff' }}>
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z" />
            <path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z" />
            <path d="M7 21h10" />
            <path d="M12 3v18" />
            <path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2" />
          </svg>
          Entrar com LawFlow
        </a>
      )}
      {google && (
        <a href={`/auth/google?returnTo=${returnTo}`} style={{ ...botao, background: '#ffffff', color: '#1f1f1f', border: '1px solid #747775' }}>
          <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
            <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.6 13.3l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z" />
            <path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.8c4.3-4 6.9-9.9 6.9-17.2z" />
            <path fill="#FBBC05" d="M10.5 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.1C1 16.6 0 20.2 0 24s1 7.4 2.6 10.7l7.9-6.1z" />
            <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.8c-2.1 1.4-4.8 2.3-8.5 2.3-6.3 0-11.6-4.1-13.5-9.9l-7.9 6.1C6.6 42.6 14.6 48 24 48z" />
          </svg>
          Entrar com Google
        </a>
      )}
      {microsoft && (
        <a href={`/auth/microsoft?returnTo=${returnTo}`} style={{ ...botao, background: '#202d4b', color: '#ffffff' }}>
          <svg width="18" height="18" viewBox="0 0 21 21" aria-hidden="true">
            <rect x="1" y="1" width="9" height="9" fill="#f25022" />
            <rect x="11" y="1" width="9" height="9" fill="#7fba00" />
            <rect x="1" y="11" width="9" height="9" fill="#00a4ef" />
            <rect x="11" y="11" width="9" height="9" fill="#ffb900" />
          </svg>
          Entrar com Microsoft
        </a>
      )}
      {lawflow && (
        <p style={{ margin: 0, fontSize: 13, lineHeight: '20px', color: 'var(--theme-elevation-600)' }}>
          Com o LawFlow entra uma só vez no back-office e no CRM/ERP; o perfil vem do LawFlow.
        </p>
      )}
      {(google || microsoft) && (
        <p style={{ margin: 0, fontSize: 13, lineHeight: '20px', color: 'var(--theme-elevation-600)' }}>
          {google ? 'Use a sua conta Google (Gmail) do escritório.' : 'Use a conta Microsoft 365 do escritório.'} O acesso é concedido pelo sócio.
        </p>
      )}
    </div>
  )
}
