import { getTranslation } from '@payloadcms/translations'
import { EntityType, groupNavItems } from '@payloadcms/ui/shared'
import type { ServerProps } from 'payload'
import React from 'react'

import { lerPlataforma, podeVerSeccao } from '@/access/modulos'
import { isAdmin, isSocio } from '@/access/roles'
import { menuLawflow } from '@/auth/lawflow-menu'

import { atalhosConteudos } from './atalhosConteudos'
import { alfabetica, ordenarGrupos, ordenarPorRotulo } from './identidade'
import { MenuLateralCliente, type GrupoMenu } from './MenuLateralCliente'
import { rascunhosPendentes, textoPendentes, textoTraducoes, traducoesPendentes } from './rascunhosPendentes'

/**
 * Menu lateral do back-office com a identidade da aplicação MOZAI: grupos em
 * cartão com cor própria, que abrem e fecham (só um aberto de cada vez), e
 * cada secção com o seu ícone. Mostra só o que o perfil do utilizador pode ver
 * (as mesmas regras do menu original do Payload) e só as funcionalidades
 * que o Administrador da plataforma lhe atribuiu. Numa sessão LawFlow, também os grupos
 * CRM e ERP com as funcionalidades que a pessoa pode abrir (plano CRM/ERP, fase 4).
 */
export async function MenuLateral(props: ServerProps & { visibleEntities?: { collections: string[]; globals: string[] } }) {
  const { payload, permissions, i18n, visibleEntities, user } = props
  if (!payload?.config || !permissions || !i18n) return null
  const admin = payload.config.routes.admin
  const plataforma = await lerPlataforma(payload)
  const grupos = ordenarGrupos(groupNavItems(
    [
      ...payload.config.collections
        .filter((c) => visibleEntities?.collections.includes(c.slug) && podeVerSeccao(user, plataforma, 'colecao', c.slug))
        // Definições › Menu (lista das páginas): só o Administrador (pedido de 08-11-2026).
        .filter((c) => c.slug !== 'paginas' || isAdmin(user))
        .map((c) => ({ type: EntityType.collection as const, entity: c })),
      ...payload.config.globals
        .filter((g) => visibleEntities?.globals.includes(g.slug) && podeVerSeccao(user, plataforma, 'global', g.slug))
        .map((g) => ({ type: EntityType.global as const, entity: g })),
    ],
    permissions,
    i18n,
  ))
  // Menus: também os botões das páginas fixas (Sobre Nós, Agendamentos, políticas).
  const atalhos = podeVerSeccao(user, plataforma, 'colecao', 'paginas') ? await atalhosConteudos(payload, permissions) : []
  const pendentes = await rascunhosPendentes(payload, permissions)
  const socio = isSocio(user)
  const traducoes = await traducoesPendentes(payload, permissions, socio)
  // Dentro de cada área, as secções por ordem alfabética.
  const dados: GrupoMenu[] = grupos.map((g) => ({
    rotulo: g.label,
    itens: alfabetica([
      ...g.entities.map((e) => ({
        slug: e.slug,
        rotulo: getTranslation(e.label, i18n),
        href: `${admin}/${e.type === EntityType.collection ? 'collections' : 'globals'}/${e.slug}`,
        ...(e.slug === 'rascunhos' && pendentes !== null
          ? { estado: pendentes > 0 ? ('alerta' as const) : ('ok' as const), estadoTexto: textoPendentes(pendentes), contador: pendentes }
          : {}),
        ...(e.slug === 'traducoes' && traducoes !== null
          ? { estado: traducoes > 0 ? ('alerta' as const) : ('ok' as const), estadoTexto: textoTraducoes(traducoes, socio), contador: traducoes }
          : {}),
      })),
      ...(g.label === 'Menus' ? atalhos : []),
    ]),
  }))
  const lawflow = await menuLawflow(payload, user)
  const todos = lawflow.estado === 'ligado' ? ordenarPorRotulo([...dados, ...lawflow.grupos]) : dados
  const u = user as { nome?: string; email?: string; perfil?: string } | null
  return (
    <MenuLateralCliente
      grupos={todos}
      inicio={admin}
      conta={`${admin}/account`}
      utilizador={u ? { nome: u.nome || u.email || 'Utilizador', email: u.email ?? '', perfil: u.perfil ?? null } : null}
    />
  )
}
