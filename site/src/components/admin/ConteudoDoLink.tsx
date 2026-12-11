'use client'

import { useConfig, useFormFields } from '@payloadcms/ui'
import Link from 'next/link'
import React, { useEffect, useState } from 'react'

import { destinoNoBackoffice } from '@/lib/destino-link'
import { voltarPara } from '@/lib/voltar'

import { BotaoEditarAtivo } from './EditarJunto'

type Estado = { href: string; pagina: string } | { aviso: string } | null

/**
 * Para onde se edita o conteúdo da página do link (por exemplo, o texto da
 * Política de Cookies). Segue o campo "Destino" à medida que se escreve.
 */
function useConteudoDoLink(): Estado {
  const { config } = useConfig()
  const endereco = useFormFields(([f]) => f.endereco?.value) as string | undefined
  const [estado, setEstado] = useState<Estado>(null)
  const admin = config.routes.admin
  const api = `${config.serverURL}${config.routes.api}`

  useEffect(() => {
    const d = destinoNoBackoffice(endereco)
    let cancelado = false
    const mostrar = (e: Estado) => !cancelado && setEstado(e)
    const t = window.setTimeout(async () => {
      if (!d) return mostrar(null)
      if (d.tipo === 'externo') return mostrar({ aviso: 'Este link abre outro site: o conteúdo não se edita aqui.' })
      if (d.tipo === 'automatica') return mostrar({ aviso: `${d.rotulo}: página criada automaticamente, sem texto para editar.` })
      if (d.tipo === 'global') return mostrar({ href: `${admin}/globals/${d.slug}?${voltarPara(window.location.pathname, 'Links')}`, pagina: d.rotulo })
      if (d.tipo === 'lista') return mostrar({ href: `${admin}/collections/${d.colecao}`, pagina: d.rotulo })
      try {
        const r = await fetch(`${api}/${d.colecao}?where[slug][equals]=${encodeURIComponent(d.slug)}&limit=1&depth=0&draft=true`, { credentials: 'include' })
        const j = (await r.json()) as { docs?: { id: number; titulo?: string; nome?: string }[] }
        const doc = j.docs?.[0]
        mostrar(
          doc
            ? { href: `${admin}/collections/${d.colecao}/${doc.id}?${voltarPara(window.location.pathname, 'Links')}`, pagina: doc.titulo ?? doc.nome ?? d.slug }
            : { aviso: `Ainda não existe nenhuma página com o endereço /${d.slug}. Crie-a em Menus > Menu.` },
        )
      } catch {
        mostrar(null)
      }
    }, 300)
    return () => {
      cancelado = true
      window.clearTimeout(t)
    }
  }, [endereco, admin, api])

  return estado
}

/**
 * Definições > Links > um link, na barra do "Guardar", à esquerda dele:
 * "Editar Menu" (este formulário: texto, destino, onde aparece) e
 * "Editar página" (o conteúdo da página para onde o link aponta).
 * O separador "Editar" do topo fica escondido nesta vista (custom.scss);
 * nas Versões volta a aparecer, como "Editar Menu", para regressar aqui.
 */
export function ControlosDoLink() {
  const estado = useConteudoDoLink()
  return (
    <div className="wsb-controlos-link">
      <BotaoEditarAtivo rotulo="Editar Menu" />
      {estado && 'href' in estado && (
        <Link className="wsb-controlos-link__btn" href={estado.href} prefetch={false} aria-label={`Editar página «${estado.pagina}»`} title={`Editar o conteúdo da página «${estado.pagina}»`}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5M9 13h6M9 17h4" />
          </svg>
          Editar página
        </Link>
      )}
    </div>
  )
}

/** No formulário, por baixo do "Destino": só os avisos (link externo, página automática ou por criar). */
export function ConteudoDoLink() {
  const estado = useConteudoDoLink()
  if (!estado || !('aviso' in estado)) return null
  return (
    <div className="wsb-conteudo-link">
      <p>{estado.aviso}</p>
    </div>
  )
}
