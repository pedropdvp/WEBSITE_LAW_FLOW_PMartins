'use client'

import { RefreshRouteOnSave } from '@payloadcms/live-preview-react'
import { useRouter } from 'next/navigation'
import React from 'react'
import { usePaginaAtual } from '@/components/site/Lingua'

/**
 * Faixa e atualização automática da pré-visualização: cada gravação no
 * back-office (rascunho ou publicação) volta a desenhar a página com o
 * conteúdo novo, sem recarregar.
 */
export function PreVisualizacao({ serverURL }: { serverURL: string }) {
  const router = useRouter()
  // O endereço real da página (com a língua), igual no servidor e no navegador.
  const pagina = usePaginaAtual()
  return (
    <>
      <RefreshRouteOnSave refresh={() => router.refresh()} serverURL={serverURL} />
      <div className="previa" role="status">
        <div className="wrap">
          <span className="tbd-chip">Pré-visualização</span>
          <p>Está a ver os rascunhos guardados no back-office. Os visitantes só veem o que está publicado.</p>
          <a href={`/pre-visualizar/sair?caminho=${encodeURIComponent(pagina)}`}>Sair da pré-visualização</a>
        </div>
      </div>
    </>
  )
}
