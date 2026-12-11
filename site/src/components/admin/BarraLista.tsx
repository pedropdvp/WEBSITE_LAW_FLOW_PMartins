'use client'

import { getTranslation } from '@payloadcms/translations'
import { ListSelection, useAuth, useConfig, useListDrawerContext, useSelection, useTranslation } from '@payloadcms/ui'
import Link from 'next/link'
import React from 'react'

import { AcaoPublicacao } from './PublicacaoSelecao'

/**
 * Barra das listas do back-office, logo abaixo da pesquisa, no topo do
 * retângulo «Registos»: uma só linha "N selecionado · Selecione tudo · Criar
 * novo · Editar · Publicar · Despublicar · Eliminar" ("Criar novo" em destaque,
 * em vez do botão pequeno junto ao título).
 * Com registos selecionados mostra as ações verdadeiras do Payload
 * (ListSelection); sem seleção mostra os mesmos botões a cinzento, exceto
 * "Selecione tudo", que seleciona a página. Os originais do cabeçalho ficam
 * escondidos em custom.scss. Nas janelas de escolha (relações) não aparece.
 */
export function BarraLista({ slug, semEdicao }: { slug: string; semEdicao?: boolean }) {
  const { count, selectedIDs, toggleAll, totalDocs } = useSelection()
  const { permissions } = useAuth()
  const { config, getEntityConfig } = useConfig()
  const { i18n, t } = useTranslation()
  const { isInDrawer } = useListDrawerContext()
  if (isInDrawer) return null

  const colecao = getEntityConfig({ collectionSlug: slug })
  const acesso = permissions?.collections?.[slug]
  const podeCriar = Boolean(acesso?.create)
  const podeEditar = !semEdicao && Boolean(acesso?.update)
  const podePublicar = Boolean(colecao?.versions?.drafts) && Boolean(acesso?.update)
  const podeEliminar = Boolean(acesso?.delete)
  const plural = getTranslation(colecao?.labels?.plural ?? slug, i18n)
  const singular = getTranslation(colecao?.labels?.singular ?? slug, i18n)
  const temAcoes = podeEditar || podePublicar || podeEliminar
  // Título «Registos» na linha de cima do retângulo (pedido de 11-11-2026).
  const titulo = (
    <h2 className="wsb-barra-lista-titulo">
      <span>Registos</span>
    </h2>
  )
  // Listas só de leitura (Rascunhos, Registos de auditoria): só o retângulo, sem botões.
  if (!podeCriar && !temAcoes) return <div className="wsb-barra-lista">{titulo}</div>
  const idUnico = podeEditar && count === 1 && selectedIDs.length === 1 ? selectedIDs[0] : null

  const criar = podeCriar && (
    <Link className="wsb-criar-novo" href={`${config.routes.admin}/collections/${slug}/create`}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 5v14M5 12h14" />
      </svg>
      Criar novo
      <span className="sr-only"> ({singular})</span>
    </Link>
  )

  return (
    <div className="wsb-barra-lista">
      {/* Retângulo «Registos» (pedido de 11-11-2026): desta barra até ao fim da lista. */}
      {titulo}
      <div className="wsb-selecao">
        {criar}
        {temAcoes &&
          (count > 0 ? (
            <>
              {/* disableBulkEdit: sem o "Editar", "Publicar" e "Despublicar" do Payload,
                  que diziam "todos os … na seleção"; os nossos (abaixo) dizem que
                  registos são, pelo nome (PublicacaoSelecao.tsx). */}
              <ListSelection
                collectionConfig={colecao}
                disableBulkDelete={!podeEliminar}
                disableBulkEdit
                hasDeletePermission={podeEliminar}
                hasTrashPermission={false}
                label={plural}
                viewType="list"
              />
              {/* "Editar" só com um registo: abre a página dele, com todos os campos
                  e os dados atuais. Com vários (ou "Selecione tudo") fica a cinzento:
                  o "Editar" em massa do Payload grava os campos escolhidos em todos
                  os selecionados e um campo vazio apagaria o conteúdo. */}
              {podeEditar &&
                (idUnico ? (
                  <Link className="list-selection__button wsb-editar-um" href={`${config.routes.admin}/collections/${slug}/${idUnico}`}>
                    {t('general:edit')}
                  </Link>
                ) : (
                  <Inativo className="wsb-editar-um" titulo="Para editar, selecione um só registo">
                    {t('general:edit')}
                  </Inativo>
                ))}
              {podePublicar && <AcaoPublicacao slug={slug} acao="publicar" />}
              {podePublicar && <AcaoPublicacao slug={slug} acao="despublicar" />}
            </>
          ) : (
            <div className="list-selection list-selection--vazia">
              <span>Nenhum selecionado</span>
              <div className="list-selection__actions">
                {totalDocs > 0 && (
                  <button type="button" className="list-selection__button" onClick={() => toggleAll()}>
                    {t('general:selectAll', { count: `(${totalDocs})`, label: '' })}
                  </button>
                )}
              </div>
              <div className="list-selection__actions">
                {podeEditar && <Inativo>{t('general:edit')}</Inativo>}
                {podePublicar && <Inativo>{t('version:publish')}</Inativo>}
                {podePublicar && <Inativo>{t('version:unpublish')}</Inativo>}
                {podeEliminar && <Inativo className="delete-documents__toggle">{t('general:delete')}</Inativo>}
              </div>
            </div>
          ))}
      </div>
    </div>
  )
}

/** Ação à vista mas desativada enquanto não há registos selecionados. */
function Inativo({
  children,
  className = '',
  titulo = 'Selecione um ou mais registos',
}: {
  children: React.ReactNode
  className?: string
  titulo?: string
}) {
  return (
    <button type="button" className={`list-selection__button ${className}`.trim()} disabled title={titulo}>
      {children}
    </button>
  )
}
