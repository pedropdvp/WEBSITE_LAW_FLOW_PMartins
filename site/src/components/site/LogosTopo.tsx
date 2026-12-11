import React from 'react'

import type { Logotipos } from '@/lib/logotipo'

/**
 * Logotipo do site e, ao lado, o segundo logotipo (Início → Cabeçalho, pedido de
 * 27-11-2026). Os dois ficam com a mesma altura (o segundo é redimensionado para
 * a do primeiro), alinhados por baixo, com `espaco` px entre eles (0 = juntos).
 * O segundo segue as regras do primeiro: a versão do tema à vista e, sem versão
 * para o modo escuro, a do modo claro numa placa branca (regras em styles.css).
 */
export function LogosTopo({ children, segundo }: { children: React.ReactNode; segundo: (Logotipos & { espaco: number }) | null }) {
  if (!segundo) return <>{children}</>
  const principal = segundo.claro ?? segundo.escuro
  if (!principal) return <>{children}</>
  const invertido = segundo.claro && segundo.escuro && segundo.escuro.url !== segundo.claro.url ? segundo.escuro : null
  return (
    <span className="logos-topo com-segundo" style={{ '--logos-espaco': `${segundo.espaco}px` } as React.CSSProperties}>
      {children}
      <span className={invertido ? 'logo logo-segundo tem-escuro' : 'logo logo-segundo'}>
        {/* Os ficheiros oficiais, tal como foram entregues. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="logo-claro" src={principal.url} alt={principal.alt} width={principal.width} height={principal.height} />
        {invertido && (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="logo-escuro" src={invertido.url} alt={invertido.alt} width={invertido.width} height={invertido.height} />
        )}
      </span>
    </span>
  )
}
