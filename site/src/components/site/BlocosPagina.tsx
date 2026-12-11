import { RichText } from '@payloadcms/richtext-lexical/react'
import Link from '@/components/site/Link'
import React from 'react'

import { visiveis } from '@/fields/common'
import { px } from '@/lib/distancias'
import { idBotaoPersonalizado } from '@/lib/botoes'
import { getBotoes, mediaURL } from '@/lib/site-data'
import type { Pagina } from '@/payload-types'

/**
 * «Distância para o bloco seguinte» do back-office. Os blocos já estão separados por
 * var(--space-md) (o «Por defeito»); a margem soma-se ou desconta-se a esse intervalo.
 */
function depois(valor: string | null | undefined): React.CSSProperties | undefined {
  const v = px(valor)
  return v ? { marginBottom: `calc(${v} - var(--space-md))` } : undefined
}

/** Os blocos visíveis de uma página (texto, imagem, chamada, perguntas frequentes). */
export async function BlocosPagina({ blocos }: { blocos: Pagina['blocos'] }) {
  // Botões criados em Definições › Botões, escolhidos nas chamadas para ação.
  const usaBotao = visiveis(blocos).some((b) => b.blockType === 'chamada' && b.botaoPersonalizado)
  const personalizados = usaBotao ? ((await getBotoes())?.personalizados ?? []) : []
  return (
    <>
      {visiveis(blocos).map((b) => {
      switch (b.blockType) {
        case 'texto': {
          const fontFamily =
            b.fonte === 'serif'
              ? 'var(--font-serif)'
              : b.fonte === 'mono'
                ? 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace'
                : 'var(--font-sans)'

          const fontSizeMap: Record<string, { size: string; line: string }> = {
            pequeno: { size: '14px', line: '22px' },
            normal: { size: '16px', line: '27px' },
            medio: { size: '18px', line: '28px' },
            grande: { size: '20px', line: '30px' },
            'muito-grande': { size: '24px', line: '34px' },
          }
          const fs = fontSizeMap[b.tamanho ?? 'normal'] ?? fontSizeMap.normal

          const textAlign =
            b.alinhamento === 'esquerda'
              ? 'left'
              : b.alinhamento === 'centro'
                ? 'center'
                : b.alinhamento === 'direita'
                  ? 'right'
                  : 'justify'

          // Uma cor por modo (validadas no back-office); styles.css escolhe a do modo ativo.
          const style = {
            fontFamily,
            fontSize: fs.size,
            lineHeight: fs.line,
            textAlign: textAlign as React.CSSProperties['textAlign'],
            ...(b.cor ? { '--bloco-cor-claro': b.cor } : {}),
            ...(b.corEscuro ? { '--bloco-cor-escuro': b.corEscuro } : {}),
            ...depois(b.distanciaSeguinte),
          } as React.CSSProperties

          return (
            <div
              key={b.id}
              className={[
                'bloco-texto',
                b.cor && 'tem-cor-claro',
                b.corEscuro && 'tem-cor-escuro',
              ]
                .filter(Boolean)
                .join(' ')}
              style={style}
            >
              {b.titulo && <h2>{b.titulo}</h2>}
              {b.corpo && <RichText data={b.corpo} />}
            </div>
          )
        }
        case 'imagem': {
          const img = mediaURL(b.imagem, 'largo')
          return img ? (
            <figure key={b.id} style={depois(b.distanciaSeguinte)}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={img.url}
                alt={img.alt}
                width={img.width}
                height={img.height}
                loading="lazy"
              />
              {b.legenda && <figcaption className="small">{b.legenda}</figcaption>}
            </figure>
          ) : null
        }
        case 'chamada': {
          // Botão escolhido de Definições › Botões; eliminado ou incompleto, fica o do bloco.
          const p = b.botaoPersonalizado ? personalizados.find((x) => x.id === b.botaoPersonalizado) : undefined
          const proprio = p?.texto && p.link && idBotaoPersonalizado(p.id) ? p : undefined
          return (
            <div key={b.id} className="card" style={depois(b.distanciaSeguinte)}>
              <h2 className="h4">{b.titulo}</h2>
              {b.texto && <p>{b.texto}</p>}
              {proprio ? (
                <Link
                  className={`btn ${proprio.estilo === 'secundario' ? 'btn-secondary' : 'btn-primary'}`}
                  data-botao={idBotaoPersonalizado(proprio.id) ?? undefined}
                  href={proprio.link as string}
                >
                  {proprio.texto}
                </Link>
              ) : (
                b.botaoTexto &&
                b.botaoLink && (
                  <Link className="btn btn-primary" data-botao="bloco-chamada" href={b.botaoLink}>
                    {b.botaoTexto}
                  </Link>
                )
              )}
            </div>
          )
        }
        case 'faq':
          return (
            <div key={b.id} className="faq" style={depois(b.distanciaSeguinte)}>
              {visiveis(b.itens).map((q) => (
                <details key={q.id}>
                  <summary>{q.pergunta}</summary>
                  <p>{q.resposta}</p>
                </details>
              ))}
            </div>
          )
        default:
          return null
      }
      })}
    </>
  )
}
