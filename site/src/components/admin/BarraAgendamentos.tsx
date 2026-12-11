import type { ServerProps } from 'payload'
import Link from 'next/link'
import React from 'react'

import { isSocio } from '@/access/roles'
import { voltarPara } from '@/lib/voltar'

import { FiltrosAgendamentos, type PessoaFiltro } from './FiltrosAgendamentos'
import { BotaoVoltar } from './BotaoVoltar'
import { InterruptorVisivel } from './InterruptorVisivel'
import { MenuDoSite } from './MenuDoSite'
import { naLista } from './naLista'

/**
 * Menus > Agendamentos, acima da lista: a ligação aos textos da página
 * /agendamento e os filtros. O Sócio filtra o escritório inteiro (perfil,
 * pessoa, datas) e faz cópias de segurança; Advogados e Assistentes só veem
 * os seus agendamentos (regra do servidor) e filtram por datas.
 */
export async function TextoPaginaAgendamento(props: ServerProps) {
  const { payload, permissions } = props
  // Na ficha de cada agendamento (o mesmo espaço Description): só «‹ Voltar a Agendamentos».
  if (!naLista(props)) return <BotaoVoltar colecao="agendamentos" rotulo="Agendamentos" />
  if (!payload) return null
  // Cópia de segurança logo a seguir, antes do retângulo «Registos». Os filtros ficam dentro
  // dele, entre a pesquisa e os botões (FiltrosNaLista, pedido de 11-11-2026).
  const filtros = <BarraAgendamentos {...props} parte="copia" />
  if (!permissions?.collections?.paginas?.read) return filtros
  const { docs } = await payload.find({
    collection: 'paginas',
    where: { slug: { equals: 'agendamento' } },
    select: { slug: true },
    depth: 0,
    limit: 1,
    overrideAccess: true,
  })
  const pagina = docs[0]
  if (!pagina) return filtros
  return (
    <>
      <div className="wsb-texto-pagina wsb-lista-cabeca">
        <InterruptorVisivel alvo="agendamento" />
        <MenuDoSite destino="/agendamento" nome="Agendamentos">
          <Link
            className="wsb-topo-btn wsb-pagina-btn"
            href={`${payload.config.routes.admin}/collections/paginas/${pagina.id}?${voltarPara(`${payload.config.routes.admin}/collections/agendamentos`, 'Agendamentos')}`}
            prefetch={false}
          >
            Abrir e editar
          </Link>
        </MenuDoSite>
      </div>
      {filtros}
    </>
  )
}

export async function BarraAgendamentos({
  payload,
  user,
  parte,
}: ServerProps & { parte?: 'filtros' | 'copia' }) {
  if (!payload) return null
  const socio = isSocio(user)
  // A cópia de segurança é só do Sócio.
  if (parte === 'copia' && !socio) return null

  let pessoas: PessoaFiltro[] = []
  if (socio && parte !== 'copia') {
    const { docs } = await payload.find({
      collection: 'users',
      where: { tipo: { equals: 'interno' } },
      select: { nome: true, email: true, perfil: true },
      sort: 'nome',
      depth: 0,
      pagination: false,
      overrideAccess: true,
    })
    pessoas = docs.map((u) => ({
      id: u.id,
      nome: u.nome || u.email,
      perfil: u.perfil ?? 'advogado',
    }))
  }

  return (
    <div className={parte === 'filtros' ? 'wsb-filtros-registos' : 'wsb-agendamentos-barra'}>
      <FiltrosAgendamentos
        socio={socio}
        pessoas={pessoas}
        api={`${payload.config.serverURL}${payload.config.routes.api}`}
        parte={parte}
      />
    </div>
  )
}

/** Agendamentos: os filtros dentro do retângulo «Registos», entre a pesquisa e os botões. */
export const FiltrosNaLista = (props: ServerProps) =>
  BarraAgendamentos({ ...props, parte: 'filtros' })
