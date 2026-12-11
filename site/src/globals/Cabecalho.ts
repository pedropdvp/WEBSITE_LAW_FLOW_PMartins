import type { Field, GlobalConfig } from 'payload'

import { anyone, socioOnly } from '@/access/roles'
import { caixa, CAMPO_PERCENTAGEM } from '@/fields/common'
import { auditGlobalChange } from '@/hooks/audit'

/** "Visível" de um elemento do cabeçalho, ligado por defeito. */
const visivel = (name: string, label: string, description?: string): Field => ({
  name,
  label,
  type: 'checkbox',
  defaultValue: true,
  admin: description ? { description } : undefined,
})

/**
 * Definições > Cabeçalho: que elementos aparecem na barra do topo do site.
 * Desligado, o elemento sai do cabeçalho (e do menu do telemóvel), mas tudo o
 * resto continua guardado: os itens do menu em Links, o logotipo em Início → Cabeçalho, as
 * línguas ativas em Idiomas.
 */
export const Cabecalho: GlobalConfig = {
  slug: 'cabecalho',
  label: 'Cabeçalho',
  admin: {
    group: 'Definições',
    description: 'Escolha o que aparece na barra do topo do site. Desligado: o elemento deixa de aparecer, mas nada é apagado.',
  },
  versions: { max: 30 },
  access: { read: anyone, update: socioOnly },
  hooks: { afterChange: [auditGlobalChange] },
  fields: [
    // Retângulo (pedido de 11-11-2026).
    caixa([
      visivel('logotipoVisivel', 'Logotipo da Escritório Exemplo visível', 'O logotipo (Menus > Início → Cabeçalho) à esquerda, com ligação à página inicial.'),
      visivel('menuVisivel', 'Menu visível (de "Início" a "Contactos")', 'As entradas do menu do topo; as entradas editam-se em Links.'),
      {
        type: 'collapsible',
        label: 'Posição do menu',
        admin: { initCollapsed: false },
        fields: [
          {
            name: 'posicaoMenu',
            label: 'Onde fica o menu',
            type: 'radio',
            defaultValue: 'topo',
            options: [
              { label: 'No topo (barra horizontal, como hoje)', value: 'topo' },
              { label: 'Painel à esquerda (abre com o botão Menu)', value: 'esquerda' },
              { label: 'Painel à direita (abre com o botão Menu)', value: 'direita' },
            ],
            admin: {
              description:
                'Com painel, as entradas do menu saem da barra do topo e abrem num painel lateral, que fecha com X ou Escape. O logotipo, a pesquisa e o botão "Marcar consulta" continuam no topo.',
            },
          },
          {
            ...visivel('contactosVisivel', 'Bloco [Contactos] visível no painel'),
            admin: {
              description: 'Telefone e email gerais (Rodapé e contactos).',
              condition: (_: unknown, s: { posicaoMenu?: string }) => (s?.posicaoMenu ?? 'topo') !== 'topo',
            },
          } as Field,
          {
            ...visivel('visiteNosVisivel', 'Bloco [Visite-nos] visível no painel'),
            admin: {
              description: 'Uma linha por escritório visível (Escritórios).',
              condition: (_: unknown, s: { posicaoMenu?: string }) => (s?.posicaoMenu ?? 'topo') !== 'topo',
            },
          } as Field,
        ],
      },
      {
        type: 'collapsible',
        label: 'Estilo da barra',
        admin: { initCollapsed: false },
        fields: [
          {
            name: 'estiloBarra',
            label: 'Estilo da barra do topo',
            type: 'radio',
            defaultValue: 'classica',
            options: [
              { label: 'Clássica: barra negra de ponta a ponta (como hoje)', value: 'classica' },
              { label: 'Flutuante: barra presa ao topo, afastada das margens, efeito vidro', value: 'flutuante' },
            ],
            admin: {
              description:
                'As duas ficam presas ao topo ao descer a página. A flutuante combina com o vídeo de fundo (Definições › Fundo › Vídeo): o primeiro ecrã passa por baixo dela.',
            },
          },
          {
            name: 'transparenciaBarra',
            label: 'Transparência da barra (%)',
            type: 'number',
            min: 0,
            max: 100,
            defaultValue: 0,
            validate: (v: unknown) =>
              v == null || (Number.isFinite(Number(v)) && Number(v) >= 0 && Number(v) <= 100) ? true : 'Entre 0 e 100.',
            admin: {
              step: 5,
              components: { Field: CAMPO_PERCENTAGEM },
              description:
                '0% = opaca, 100% = totalmente transparente. Aplica-se no primeiro ecrã (por cima do vídeo ou da fotografia); ao descer a página, a barra volta a ficar opaca para o menu continuar legível.',
            },
          },
          visivel('desfoqueBarra', 'Desfocar o que passa por trás (efeito vidro)', 'Só se nota com alguma transparência.'),
          {
            name: 'menuMaiusculas',
            label: 'Entradas do menu em maiúsculas pequenas (estilo etiqueta)',
            type: 'checkbox',
            defaultValue: false,
            admin: {
              description: 'Só muda a aparência: o texto das entradas continua escrito como em Links.',
            },
          },
        ],
      },
      visivel('pesquisaVisivel', 'Lupa de pesquisa visível', 'O botão de pesquisa e o atalho Ctrl/Cmd + K.'),
      visivel('botaoMarcarVisivel', 'Botão "Marcar consulta" visível', 'O botão do topo; o texto e o destino editam-se em Links (Botão do topo).'),
      {
        type: 'collapsible',
        label: 'Modo claro / escuro',
        admin: { initCollapsed: false },
        fields: [
          {
            name: 'modosCor',
            label: 'Modos do site',
            type: 'radio',
            defaultValue: 'ambos',
            options: [
              { label: 'Os dois (o visitante escolhe; abre em modo escuro)', value: 'ambos' },
              { label: 'Só o modo claro', value: 'claro' },
              { label: 'Só o modo escuro', value: 'escuro' },
            ],
            admin: { description: 'Com um só modo, o site fica sempre nesse modo e o botão claro/escuro não aparece.' },
          },
          visivel('botaoTemaVisivel', 'Botão "Modo claro / escuro" visível', 'Só conta com os dois modos ligados.'),
        ],
      },
      {
        type: 'collapsible',
        label: 'Idioma',
        admin: { initCollapsed: false },
        fields: [
          visivel('idiomaVisivel', 'Lista de idiomas visível', 'O botão PT · EN · FR · ES · CHI.'),
          {
            name: 'idiomasVisiveis',
            label: 'Idiomas que aparecem na lista',
            type: 'group',
            admin: {
              description:
                'Desligado: o idioma não aparece na lista. Um idioma visível mas ainda não ativo (Definições > Idiomas) aparece a cinzento, com "Brevemente".',
            },
            fields: [
              {
                type: 'row',
                fields: [
                  visivel('pt', 'Português (PT)'),
                  visivel('en', 'Inglês (EN)'),
                  visivel('fr', 'Francês (FR)'),
                  visivel('es', 'Espanhol (ES)'),
                  visivel('zh', 'Chinês (CHI)'),
                ],
              },
            ],
          },
        ],
      },
    ], { label: 'Definições - Cabeçalho' }),
  ],
}
