'use client'

import { useNav } from '@payloadcms/ui'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import React, { useState } from 'react'

import { iniciais } from '@/lib/iniciais'

import { COR_GRUPO, Icone } from './identidade'

export type GrupoMenu = {
  rotulo: string
  itens: {
    slug: string
    rotulo: string
    href: string
    estado?: 'ok' | 'alerta'
    estadoTexto?: string
    contador?: number
    /** Ícone de outra secção (por omissão, o do slug). */
    icone?: string
    /** Abre o LawFlow num novo separador (grupos CRM e ERP). */
    externo?: boolean
  }[]
}

/** Seta de «abre noutro separador». */
const Externo = () => (
  <svg className="wsb-menu-externo" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
  </svg>
)

const Seta = ({ aberto }: { aberto: boolean }) => (
  <svg className="wsb-grupo-seta" viewBox="0 0 24 24" aria-hidden="true">
    <path d={aberto ? 'm6 9 6 6 6-6' : 'm9 6 6 6-6 6'} />
  </svg>
)


const PERFIS: Record<string, string> = { admin: 'Administrador da plataforma', socio: 'Sócio', advogado: 'Advogado', assistente: 'Assistente' }

export function MenuLateralCliente({
  grupos,
  inicio,
  conta,
  utilizador,
}: {
  grupos: GrupoMenu[]
  inicio: string
  conta: string
  utilizador: { nome: string; email: string; perfil: string | null } | null
}) {
  const { hydrated, navOpen, navRef, shouldAnimate } = useNav()
  const pathname = usePathname()
  const corresponde = (href: string) => pathname === href || pathname.startsWith(`${href}/`)
  // A ligação mais específica ganha: em /collections/paginas/3 (Sobre Nós) fica
  // ativo "Sobre Nós" e não também "Páginas".
  const maisEspecifica = grupos
    .flatMap((g) => g.itens.map((i) => i.href))
    .filter(corresponde)
    .sort((a, b) => b.length - a.length)[0]
  const ativo = (href: string) => (href === conta ? corresponde(href) : href === maisEspecifica)
  const grupoAtivo = grupos.find((g) => g.itens.some((i) => ativo(i.href)))?.rotulo ?? null

  // Acordeão (como na MOZAI): abre o grupo da página atual; mudar de página
  // para outro grupo abre esse e fecha o anterior.
  const [aberto, setAberto] = useState<string | null>(grupoAtivo)
  const [observado, setObservado] = useState<string | null>(grupoAtivo)
  if (grupoAtivo !== observado) {
    setObservado(grupoAtivo)
    if (grupoAtivo) setAberto(grupoAtivo)
  }

  return (
    <aside
      className={['nav', 'wsb-menu', navOpen && 'nav--nav-open', shouldAnimate && 'nav--nav-animate', hydrated && 'nav--nav-hydrated'].filter(Boolean).join(' ')}
      inert={!navOpen ? true : undefined}
    >
      <div className="nav__scroll" ref={navRef}>
        <nav className="nav__wrap wsb-menu-wrap" aria-label="Menu do back-office">
          <Link href={inicio} className={['wsb-menu-link', 'wsb-menu-inicio', pathname === inicio && 'ativo'].filter(Boolean).join(' ')} aria-current={pathname === inicio ? 'page' : undefined}>
            <Icone slug="inicio" />
            <span>Início / Painel</span>
          </Link>

          {grupos.map((g) => {
            const estaAberto = aberto === g.rotulo
            const id = `wsb-grupo-${g.rotulo.normalize('NFD').replace(/[^\w]+/g, '-').toLowerCase()}`
            return (
              <div key={g.rotulo} className={['wsb-grupo', `wsb-grupo--${COR_GRUPO[g.rotulo] ?? 'esmeralda'}`, grupoAtivo === g.rotulo && 'ativo'].filter(Boolean).join(' ')}>
                <button type="button" className="wsb-grupo-cabecalho" aria-expanded={estaAberto} aria-controls={id} onClick={() => setAberto(estaAberto ? null : g.rotulo)}>
                  <span>{g.rotulo}</span>
                  <Seta aberto={estaAberto} />
                </button>
                <div id={id} hidden={!estaAberto} className="wsb-grupo-itens">
                  {g.itens.map((i) =>
                    i.externo ? (
                      <a key={i.slug} id={`nav-${i.slug}`} href={i.href} target="_blank" rel="noopener noreferrer" className="wsb-menu-link">
                        <Icone slug={i.icone ?? i.slug} />
                        <span>{i.rotulo}</span>
                        <Externo />
                        <span className="wsb-sr"> (abre o LawFlow num novo separador)</span>
                      </a>
                    ) : (
                    <Link
                      key={i.slug}
                      id={`nav-${i.slug}`}
                      href={i.href}
                      prefetch={false}
                      className={['wsb-menu-link', ativo(i.href) && 'ativo', i.estado && `wsb-menu-link--${i.estado}`].filter(Boolean).join(' ')}
                      aria-current={ativo(i.href) ? 'page' : undefined}
                    >
                      <Icone slug={i.slug} />
                      <span>{i.rotulo}</span>
                      {i.estadoTexto && (
                        <span className="wsb-estado-rascunhos" title={i.estadoTexto}>
                          <span aria-hidden="true">{i.contador}</span>
                          <span className="wsb-sr">{i.estadoTexto}</span>
                        </span>
                      )}
                    </Link>
                    ),
                  )}
                </div>
              </div>
            )
          })}

          {utilizador && (
            <Link href={conta} className={['wsb-perfil-cartao', ativo(conta) && 'ativo'].filter(Boolean).join(' ')} title="O meu perfil">
              <span className="wsb-avatar" aria-hidden="true">
                {iniciais(utilizador.nome)}
              </span>
              <span className="wsb-perfil-texto">
                <strong>{utilizador.nome}</strong>
                <span>{[utilizador.perfil && PERFIS[utilizador.perfil], utilizador.email].filter(Boolean).join(' · ')}</span>
              </span>
            </Link>
          )}
        </nav>
      </div>
    </aside>
  )
}
