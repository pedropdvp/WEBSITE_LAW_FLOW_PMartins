import { getTranslation } from '@payloadcms/translations'
import { EntityType } from '@payloadcms/ui/shared'
import type { ServerProps } from 'payload'
import Link from 'next/link'
import React from 'react'

import { lerPlataforma, podeVerSeccao } from '@/access/modulos'

import { isAdmin } from '@/access/roles'
import { menuLawflow } from '@/auth/lawflow-menu'

import { atalhosConteudos } from './atalhosConteudos'
import { alfabetica, COR_GRUPO, Icone, ordenarGrupos } from './identidade'
import { rascunhosPendentes, textoPendentes } from './rascunhosPendentes'

type Grupo = { label: string; entities: { slug: string; type: EntityType; label: unknown }[] }
type Cartao = { slug: string; rotulo: string; href: string; criar: string | null; icone?: string; externo?: boolean }

/**
 * Painel (página inicial do back-office) com a identidade da MOZAI: um
 * retângulo com a cor de cada área (Coleções, Menus, Definições, Área
 * reservada, Administração) e, dentro, as secções por ordem alfabética, com
 * o ícone de cada uma e "+" para criar (quando o perfil o permite). Numa sessão LawFlow,
 * também o CRM e o ERP, cujas entradas abrem o LawFlow (plano CRM/ERP, fase 4).
 */
export async function Painel(props: ServerProps & { navGroups?: Grupo[]; searchParams?: Record<string, string | string[] | undefined> }) {
  const { navGroups, payload, permissions, i18n, user, searchParams } = props
  // GuardaModulo.tsx: abriu uma secção que não lhe foi atribuída.
  const semAcesso = Boolean(searchParams?.['sem-acesso'])
  if (!payload?.config || !i18n) return null
  const admin = payload.config.routes.admin
  const nome = (user as { nome?: string } | null)?.nome
  // Menus: também os botões das páginas fixas (Sobre Nós, Agendamentos, políticas).
  const plataforma = await lerPlataforma(payload)
  const atalhos = podeVerSeccao(user, plataforma, 'colecao', 'paginas') ? await atalhosConteudos(payload, permissions) : []
  // Só as secções das funcionalidades atribuídas à pessoa.
  const grupos = (navGroups ?? [])
    .map((g) => ({ ...g, entities: g.entities.filter((e) => podeVerSeccao(user, plataforma, e.type === EntityType.collection ? 'colecao' : 'global', e.slug) && (e.slug !== 'paginas' || isAdmin(user))) }))
    .filter((g) => g.entities.length > 0)
  // Definições > Rascunhos: verde sem pedidos, vermelho com pedidos por aprovar.
  const pendentes = await rascunhosPendentes(payload, permissions)
  const lawflow = await menuLawflow(payload, user)
  const areas: { label: string; itens: Cartao[] }[] = ordenarGrupos([
    ...grupos.map((g) => ({
      label: g.label,
      itens: alfabetica<Cartao>([
        ...g.entities.map((e) => {
          const colecao = e.type === EntityType.collection
          return {
            slug: e.slug,
            rotulo: String(getTranslation(e.label as Parameters<typeof getTranslation>[0], i18n)),
            href: `${admin}/${colecao ? 'collections' : 'globals'}/${e.slug}`,
            criar: colecao && Boolean(permissions?.collections?.[e.slug]?.create) ? `${admin}/collections/${e.slug}/create` : null,
          }
        }),
        ...(g.label === 'Menus' ? atalhos.map((a) => ({ ...a, criar: null })) : []),
      ]),
    })),
    ...(lawflow.estado === 'ligado' ? lawflow.grupos.map((g) => ({ label: g.rotulo, itens: g.itens.map((i) => ({ ...i, criar: null })) })) : []),
  ])

  return (
    <div className="wsb-painel gutter--left gutter--right">
      <header className="wsb-painel-cabecalho">
        <h1>{nome ? `Olá, ${nome}` : 'Painel'}</h1>
        <p>Escolha a área e a secção que quer editar.</p>
        {semAcesso && (
          <p className="wsb-painel-aviso" role="status">
            Não tem acesso a essa secção. Peça-o ao Administrador da plataforma.
          </p>
        )}
        {areas.length === 0 && <p className="wsb-painel-aviso">Ainda não tem secções atribuídas. O Administrador da plataforma dá-lhe acesso a cada uma.</p>}
        {lawflow.estado === 'outro-login' && (
          <p className="wsb-painel-aviso">O CRM e o ERP do escritório estão no LawFlow. Para os ver aqui, saia e entre com «Entrar com LawFlow».</p>
        )}
      </header>
      <div className="wsb-painel-areas">
        {areas.map((g) => {
          const itens = g.itens
          const id = `painel-${g.label.normalize('NFD').replace(/[^\w]+/g, '-').toLowerCase()}`
          return (
            <section key={g.label} className={`wsb-grupo wsb-grupo--${COR_GRUPO[g.label] ?? 'esmeralda'} wsb-painel-area`} aria-labelledby={id}>
              <h2 id={id} className="wsb-painel-area-titulo">
                {g.label}
              </h2>
              <ul className="wsb-painel-cartoes">
                {itens.map((i) => {
                  const estado = i.slug === 'rascunhos' && pendentes !== null ? (pendentes > 0 ? 'alerta' : 'ok') : null
                  return (
                  <li key={i.slug} className={['wsb-painel-cartao', estado && `wsb-painel-cartao--${estado}`].filter(Boolean).join(' ')}>
                    {i.externo ? (
                      <a href={i.href} target="_blank" rel="noopener noreferrer" className="wsb-painel-ligacao">
                        <Icone slug={i.icone ?? i.slug} />
                        <span>{i.rotulo}</span>
                        <span className="wsb-sr"> (abre o LawFlow num novo separador)</span>
                      </a>
                    ) : (
                      <Link href={i.href} prefetch={false} className="wsb-painel-ligacao">
                        <Icone slug={i.slug} />
                        <span>{i.rotulo}</span>
                        {estado && <span className="wsb-estado-rascunhos">{textoPendentes(pendentes ?? 0)}</span>}
                      </Link>
                    )}
                    {i.criar && (
                      <Link href={i.criar} prefetch={false} className="wsb-painel-criar" aria-label={`Criar em ${i.rotulo}`} title="Criar novo">
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                          <path d="M12 5v14M5 12h14" />
                        </svg>
                      </Link>
                    )}
                  </li>
                  )
                })}
              </ul>
            </section>
          )
        })}
      </div>
    </div>
  )
}
