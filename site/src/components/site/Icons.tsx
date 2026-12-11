import React from 'react'

/* Ícones de traço fino, como no design system (sem emoji, que mudam de aspeto
   em cada sistema e são lidos de forma imprevisível pelos leitores de ecrã). */

const base = {
  viewBox: '0 0 24 24',
  width: 18,
  height: 18,
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.5,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
}

export const PinIcon = () => (
  <svg {...base}>
    <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z" />
    <circle cx="12" cy="9.5" r="2.5" />
  </svg>
)

export const PhoneIcon = () => (
  <svg {...base}>
    <path d="M5 4h3l1.5 4.5-2 1.2a11 11 0 0 0 6.8 6.8l1.2-2L20 16v3a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z" />
  </svg>
)

export const MailIcon = () => (
  <svg {...base}>
    <rect x="3" y="5" width="18" height="14" rx="1.5" />
    <path d="m3.5 6 8.5 7 8.5-7" />
  </svg>
)

/** Balão de conversa com auscultador (WhatsApp), no mesmo traço fino dos outros. */
export const WhatsappIcon = () => (
  <svg {...base}>
    <path d="M4 20l1.3-3.9A8.5 8.5 0 1 1 8 18.8L4 20Z" />
    <path d="M9.5 8.5c0 3.3 2.7 6 6 6l1-1.5-2-1-1 .8a4 4 0 0 1-2.3-2.3l.8-1-1-2-1.5 1Z" />
  </svg>
)
