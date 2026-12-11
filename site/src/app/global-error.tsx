'use client'

import React from 'react'

/**
 * Último recurso, quando falha o próprio esqueleto da página. Sem detalhes
 * técnicos para o visitante; só o código de referência do registo do servidor.
 * Estilos próprios e simples (esta página não carrega os do site).
 */
export default function ErroGlobal({ error, retry }: { error: unknown; retry: () => void }) {
  const codigo = error && typeof error === 'object' && 'digest' in error && typeof error.digest === 'string' ? error.digest : null
  return (
    <html lang="pt-PT">
      <body style={{ margin: 0, minHeight: '100vh', display: 'grid', placeItems: 'center', background: '#0d1624', color: '#f0f1f2', fontFamily: 'system-ui, sans-serif' }}>
        <title>Erro | Escritório Exemplo</title>
        <main style={{ maxWidth: 560, padding: 24 }}>
          <h1 style={{ fontFamily: 'Georgia, serif', fontWeight: 600 }}>Não foi possível mostrar esta página</h1>
          <p style={{ lineHeight: 1.6, color: '#c5cad6' }}>Ocorreu um problema do nosso lado. Tente novamente dentro de momentos.</p>
          {codigo && <p style={{ fontSize: 13, color: '#c5cad6' }}>Código de referência: {codigo}</p>}
          <p style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <button type="button" onClick={() => retry()} style={{ minHeight: 44, padding: '0 20px', border: 0, borderRadius: 4, background: '#b9c6ec', color: '#0a1835', font: 'inherit', cursor: 'pointer' }}>
              Tentar novamente
            </button>
            {/* Ligação normal: o esqueleto falhou, por isso recarrega-se a página inicial. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a href="/" style={{ display: 'inline-flex', alignItems: 'center', minHeight: 44, padding: '0 20px', border: '1px solid #b9c6ec', borderRadius: 4, color: '#b9c6ec', textDecoration: 'none' }}>
              Voltar ao início
            </a>
          </p>
        </main>
      </body>
    </html>
  )
}
