import type { GlobalConfig } from 'payload'

import { anyone, socioOnly } from '@/access/roles'
import { caixa, CAMPO_COR, soImagens, visivelLinha, visivelNoSite, visivelSeccao } from '@/fields/common'
import { HEX } from '@/lib/contrast'
import { copiadoDoPT } from '@/fields/localizacao'
import { auditGlobalChange } from '@/hooks/audit'

/** Máximo de logotipos na barra do rodapé. */
export const MAX_LOGOTIPOS = 6

/** Ligação de um logotipo: https:// ou um caminho do site. */
export function ligacaoLogotipo(value: unknown): true | string {
  if (!value) return true
  const ok = typeof value === 'string' && /^(https:\/\/\S+|\/\S*)$/.test(value.trim())
  return ok || 'Use um endereço começado por https:// ou um caminho do site começado por /.'
}

/**
 * Rodapé: título e contactos gerais (telefone, email e WhatsApp). As moradas e telefones vêm de
 * Definições > Escritórios; as ligações legais, as redes sociais e o menu do
 * rodapé vêm de Links.
 */
export const Rodape: GlobalConfig = {
  slug: 'rodape',
  label: 'Rodapé',
  admin: { group: 'Definições' },
  versions: { max: 30 },
  access: { read: anyone, update: socioOnly },
  hooks: { afterChange: [auditGlobalChange] },
  // Um só retângulo (pedido de 11-11-2026): o «Visível no site» afeta todos estes campos.
  fields: [
    caixa([
      visivelNoSite(
        'O rodapé aparece completo em todas as páginas: contactos, redes sociais, menu do rodapé e informação legal.',
        'Escondido: do rodapé ficam só as ligações à Política de Privacidade, à Política de Cookies e ao Mapa do site (sempre acessíveis, RGPD) e o ©.',
      ),
      // «Visível no site» de Definições > Redes Sociais: muda-se lá (InterruptorVisivel), não aqui.
      { name: 'redesVisiveis', type: 'checkbox', defaultValue: true, admin: { hidden: true } },
      {
        name: 'tituloRedesSociais',
        label: 'Título da secção de redes sociais',
        type: 'text',
        localized: true,
        admin: { description: 'Vazio: usa o título em português; se também não houver alteração em PT, usa o texto do idioma do site. Pode personalizar este título por língua.' },
      },
      { name: 'titulo', label: 'Título da secção de contactos', type: 'text', defaultValue: 'Chegue até nós', localized: true },
      {
        type: 'row',
        fields: [
          // Por língua, com cópia do português (pedido de 26-11-2026): vazio numa língua, vale o do PT.
          copiadoDoPT({ name: 'telefoneGeral', label: 'Telefone geral', type: 'text' }),
          copiadoDoPT({ name: 'emailGeral', label: 'Email geral', type: 'email' }),
        ],
      },
      copiadoDoPT({
        name: 'whatsapp',
        label: 'WhatsApp (número de contacto)',
        type: 'text',
        validate: (v: unknown) =>
          !v || (typeof v === 'string' && /^\+?[\d ]{9,20}$/.test(v.trim())) ? true : 'Indique o número com o indicativo do país, por exemplo +351 910 707 311.',
        admin: {
          description:
            'Número do botão WhatsApp do site (barra de baixo no telemóvel), com o indicativo do país, por exemplo +351 910 707 311. Vazio: usa o WhatsApp do primeiro escritório que o tiver; sem nenhum, o botão leva a Contactos.',
        },
      }),
    ], { label: 'Definições - Rodapé' }),
    caixa([
      {
        name: 'fundoTipo', label: 'Fundo do rodapé', type: 'radio', defaultValue: 'tema', admin: { layout: 'horizontal' }, options: [
          { label: 'Cor do Tema (como está)', value: 'tema' }, { label: 'Outra cor', value: 'cor' },
          { label: 'Fotografia', value: 'fotografia' }, { label: 'Continuar o fundo do Hero', value: 'hero' },
        ],
      },
      { name: 'fundoCorClaro', label: 'Cor no modo claro', type: 'text', admin: { width: '50%', condition: (d) => d?.fundoTipo === 'cor', components: { Field: CAMPO_COR } }, validate: (v: unknown) => !v || (typeof v === 'string' && HEX.test(v)) || 'Use o formato #rrggbb.' },
      { name: 'fundoCorEscuro', label: 'Cor no modo escuro', type: 'text', admin: { width: '50%', condition: (d) => d?.fundoTipo === 'cor', components: { Field: CAMPO_COR } }, validate: (v: unknown) => !v || (typeof v === 'string' && HEX.test(v)) || 'Use o formato #rrggbb.' },
      { name: 'fundoFotografia', label: 'Fotografia do rodapé', type: 'upload', relationTo: 'media', filterOptions: soImagens, admin: { condition: (d) => d?.fundoTipo === 'fotografia', description: 'Horizontal, preferencialmente com 1600 px ou mais de largura.' } },
      { name: 'fundoPosicao', label: 'Parte da fotografia que fica à vista', type: 'select', defaultValue: 'centro', admin: { condition: (d) => d?.fundoTipo === 'fotografia' }, options: [{ label: 'Em cima', value: 'topo' }, { label: 'Ao centro', value: 'centro' }, { label: 'Em baixo', value: 'baixo' }] },
      { name: 'fundoVeu', label: 'Véu sobre a fotografia (%)', type: 'number', min: 0, max: 90, defaultValue: 40, admin: { condition: (d) => d?.fundoTipo === 'fotografia', step: 5, description: 'Para manter os textos do rodapé legíveis.' } },
      { name: 'fundoHeroNota', type: 'ui', admin: { condition: (d) => d?.fundoTipo === 'hero', components: { Field: '@/components/admin/FundoHeroNota#FundoHeroNota' } } },
    ], { label: 'Fundo do rodapé' }),
    // Barra de logotipos no rodapé (pedido de 27-11-2026): até 6, cada um com versão para o modo claro
    // e para o modo escuro e ligação opcional. Acrescentam-se, alteram-se e apagam-se aqui.
    caixa([
      visivelSeccao('logotiposVisiveis'),
      {
        name: 'espacamentoLogotipos',
        label: 'Distância da linha dos logotipos aos títulos (px)',
        type: 'number',
        min: 0,
        max: 128,
        defaultValue: 32,
        admin: {
          step: 4,
          description: 'Distância vertical entre a linha fina sob os logotipos e os títulos «Chegue até nós», «Redes sociais» e «Site».',
        },
      },
      {
        name: 'logotipos',
        label: 'Logotipos',
        labels: { singular: 'Logotipo', plural: 'Logotipos' },
        type: 'array',
        maxRows: MAX_LOGOTIPOS,
        admin: {
          description: `Até ${MAX_LOGOTIPOS} logotipos, numa barra acima dos contactos, redes sociais e menu, pela ordem da lista (arraste para mudar). Use os ficheiros oficiais, tal como foram entregues.`,
        },
        fields: [
          visivelLinha,
          { name: 'nome', label: 'Nome (lido pelos leitores de ecrã)', type: 'text', required: true, maxLength: 80 },
          {
            type: 'row',
            fields: [
              {
                name: 'claro',
                label: 'Logotipo para o modo claro',
                type: 'upload',
                relationTo: 'media',
                filterOptions: soImagens,
                required: true,
                // Obrigatório no formulário, mas sem NOT NULL na base de dados (o Payload não o cria em campos
                // com admin.condition): senão uma imagem usada aqui, mesmo só no histórico, não se apagava da
                // biblioteca. Sem imagem, o logotipo sai da barra (logotiposDoRodape).
                admin: { width: '50%', condition: () => true },
              },
              {
                name: 'escuro',
                label: 'Logotipo para o modo escuro (opcional)',
                type: 'upload',
                relationTo: 'media',
                filterOptions: soImagens,
                admin: { width: '50%', description: 'Versão para fundos escuros. Sem ela, o modo escuro mostra a do modo claro numa placa branca.' },
              },
            ],
          },
          {
            name: 'link',
            label: 'Ligação (opcional)',
            type: 'text',
            validate: ligacaoLogotipo,
            admin: { description: 'Endereço https:// (abre num novo separador) ou caminho do site começado por /.' },
          },
        ],
      },
    ], { label: 'Definições - Logotipos no rodapé' }),
  ],
}
