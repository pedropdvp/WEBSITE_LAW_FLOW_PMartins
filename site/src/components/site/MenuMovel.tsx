'use client'

import { usePathname } from 'next/navigation'
import React, { useEffect, useRef } from 'react'

import type { FonteLogo } from '@/lib/logotipo'

import { LinkSitio } from './LinkSitio'
import { LogoAnimado } from './LogoAnimado'
import { ABRIR_PESQUISA } from './Pesquisa'
import { useEhAtual, useTextos } from '@/components/site/Lingua'
import { fmt } from '@/i18n/site'

type Item = { id?: string | number | null; rotulo: string; link: string }

/** Onde abre o menu: ecrã inteiro (telemóvel com o menu no topo) ou painel lateral (Definições > Cabeçalho). */
export type LadoMenu = 'ecra' | 'esquerda' | 'direita'

/**
 * Menu do telemóvel e do tablet (abaixo de 1280 px, onde o menu do topo não
 * cabe): ecrã inteiro com as entradas do menu (Links → Menu do topo), o botão
 * de marcação, a pesquisa e os contactos gerais.
 *
 * Com o menu num painel lateral (Definições > Cabeçalho > Posição do menu), é
 * o mesmo diálogo, aberto à esquerda ou à direita em todas as larguras, com o
 * logotipo, os blocos [Contactos] e [Visite-nos] e a linha de direitos.
 *
 * Janela modal nativa: Escape fecha, o foco fica lá dentro e volta ao botão ao fechar.
 */
export function MenuMovel({
  itens,
  cta,
  telefone,
  email,
  pesquisa = true,
  lado = 'ecra',
  marca,
  escritorios = [],
  mostrarContactos = true,
  mostrarVisite = true,
}: {
  itens: Item[]
  cta?: Item
  /** Lupa ligada em Definições > Cabeçalho: sem ela, o menu não oferece a pesquisa. */
  pesquisa?: boolean
  telefone?: { texto: string; href: string } | null
  email?: string | null
  lado?: LadoMenu
  marca?: { nome: string; claro: FonteLogo | null; escuro: FonteLogo | null; duracao: number | null; emLoop: boolean }
  escritorios?: { id?: string | number | null; nome: string; cidade: string; slug?: string | null }[]
  mostrarContactos?: boolean
  mostrarVisite?: boolean
}) {
  const t = useTextos()
  const dialogo = useRef<HTMLDialogElement>(null)
  const pathname = usePathname()
  const atual = useEhAtual()
  const fechar = () => dialogo.current?.close()
  const lateral = lado !== 'ecra'

  // Fecha ao mudar de página (também com o botão Recuar do navegador).
  useEffect(() => {
    dialogo.current?.close()
  }, [pathname])

  // Fecha ao clicar no véu, fora do painel (só no painel lateral; o ecrã inteiro não tem véu à vista).
  const clicarFora = (e: React.MouseEvent<HTMLDialogElement>) => {
    if (lateral && e.target === dialogo.current) fechar()
  }

  const contactos = mostrarContactos && (telefone || email)
  const visite = mostrarVisite && escritorios.length > 0

  const fecharBtn = (
    <button type="button" className="iconbtn" onClick={fechar} aria-label={t.menu.fechar}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M6 6l12 12M18 6 6 18" />
      </svg>
    </button>
  )

  return (
    <>
      <button
        type="button"
        className="iconbtn menubtn"
        aria-label={t.menu.abrir}
        aria-haspopup="dialog"
        onClick={() => dialogo.current?.showModal()}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 7h16M4 12h16M4 17h16" />
        </svg>
      </button>
      <dialog
        ref={dialogo}
        className={lateral ? `mmenu mmenu-lado ${lado === 'esquerda' ? 'mmenu-esq' : 'mmenu-dir'}` : 'mmenu'}
        aria-label={t.menu.menu}
        onClick={clicarFora}
      >
        <div className={lateral ? 'mmenu-in' : 'wrap mmenu-in'}>
          <div className="mmenu-topo">
            {lateral && marca ? (
              // O mesmo logotipo da barra do topo (Início → Cabeçalho), imagem ou vídeo.
              <LogoAnimado
                href="/"
                rotulo={fmt(t.comum.paginaInicial, { nome: marca.nome })}
                nome={marca.nome}
                claro={marca.claro}
                escuro={marca.escuro}
                duracao={marca.duracao}
                emLoop={marca.emLoop}
                onClick={fechar}
              />
            ) : (
              <span className="kicker">{t.menu.menu}</span>
            )}
            {fecharBtn}
          </div>
          {itens.length > 0 && (
            <nav aria-label={lateral ? t.comum.principal : t.menu.principalTelemovel}>
              <ul>
                {itens.map((i) => (
                  <li key={i.id ?? i.link}>
                    <LinkSitio href={i.link} aria-current={atual(i.link) ? 'page' : undefined} onClick={fechar}>
                      {i.rotulo}
                    </LinkSitio>
                  </li>
                ))}
              </ul>
            </nav>
          )}
          <div className="mmenu-acoes">
            {cta && (
              <LinkSitio className="btn btn-primary" data-botao="menu-movel-marcar" href={cta.link} onClick={fechar}>
                {cta.rotulo}
              </LinkSitio>
            )}
            {pesquisa && (
              <button
                type="button"
                className="btn btn-secondary"
                data-botao="menu-movel-pesquisa"
                onClick={() => {
                  fechar()
                  window.dispatchEvent(new Event(ABRIR_PESQUISA))
                }}
              >
                {t.menu.pesquisar}
              </button>
            )}
          </div>
          {lateral ? (
            (contactos || visite || marca) && (
              <div className="mmenu-info">
                {contactos && (
                  <section className="mmenu-bloco" aria-labelledby="mmenu-contactos">
                    <h2 id="mmenu-contactos" className="mmenu-kicker">
                      <span aria-hidden="true">[ </span>{t.menu.contactos}<span aria-hidden="true"> ]</span>
                    </h2>
                    <ul>
                      {email && (
                        <li>
                          <a href={`mailto:${email}`}>{email}</a>
                        </li>
                      )}
                      {telefone && (
                        <li>
                          <a href={telefone.href}>{telefone.texto}</a>
                        </li>
                      )}
                    </ul>
                  </section>
                )}
                {visite && (
                  <section className="mmenu-bloco" aria-labelledby="mmenu-visite">
                    <h2 id="mmenu-visite" className="mmenu-kicker">
                      <span aria-hidden="true">[ </span>{t.menu.visite}<span aria-hidden="true"> ]</span>
                    </h2>
                    <ul>
                      {escritorios.map((e) => (
                        <li key={e.id ?? e.nome}>
                          <LinkSitio href={e.slug ? `/contactos#esc-${e.slug}` : '/contactos'} onClick={fechar}>
                            {fmt(t.menu.visiteEm, { cidade: e.cidade })}
                          </LinkSitio>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}
                {marca && (
                  <p className="mmenu-direitos">
                    © {new Date().getFullYear()} {marca.nome}
                  </p>
                )}
              </div>
            )
          ) : (
            (telefone || email) && (
              <ul className="mmenu-contactos">
                {telefone && (
                  <li>
                    <a href={telefone.href}>{telefone.texto}</a>
                  </li>
                )}
                {email && (
                  <li>
                    <a href={`mailto:${email}`}>{email}</a>
                  </li>
                )}
              </ul>
            )
          )}
        </div>
      </dialog>
    </>
  )
}
