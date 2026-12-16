import type { GlobalConfig } from 'payload'

import { socioOnly, staffOnly } from '@/access/roles'
import { caixa, fundoDaPagina, visivelNoSite, visivelSeccao } from '@/fields/common'
import { auditGlobalChange } from '@/hooks/audit'

/**
 * Página Contactos: os textos do formulário (Nome, Email, Assunto, Mensagem).
 * Para onde seguem as mensagens está em Definições > E-mails; as moradas e
 * telefones vêm de Escritórios e de Rodapé e contactos. Só a equipa lê esta
 * configuração pela API; o site lê-a no servidor.
 */
export const PaginaContactos: GlobalConfig = {
  slug: 'pagina-contactos',
  label: 'Contactos',
  admin: { group: 'Menus' },
  versions: { max: 30 },
  access: { read: staffOnly, update: socioOnly },
  hooks: { afterChange: [auditGlobalChange] },
  // Retângulos por tema (pedido de 11-11-2026): 1) «Visível no site» e onde aparece no website;
  // 2) o formulário, do «Visível» à «Mensagem depois de enviar» (e as outras línguas, quando ativas).
  fields: [
    caixa([
      visivelNoSite(
        'A página /contactos abre e aparece nos menus em que estiver.',
        'Escondido: a página /contactos não abre e sai dos menus, da pesquisa e do sitemap.',
      ),
      // Quadro «Menu do site»: a entrada Contactos nos menus do topo e do rodapé.
      {
        name: 'menuDoSite',
        type: 'ui',
        admin: { components: { Field: { path: '@/components/admin/MenuDoSite#MenuDoSiteCampo', clientProps: { destino: '/contactos', nome: 'Contactos' } } } },
      },
    ], { site: true }),
    caixa([
      visivelSeccao('formularioVisivel'),
      { name: 'titulo', label: 'Título do formulário', type: 'text', defaultValue: 'Envie-nos uma mensagem', localized: true },
      {
        name: 'introducao',
        label: 'Texto antes do formulário',
        type: 'textarea',
        localized: true,
        defaultValue: 'Responderemos com a maior brevidade possível. Não inclua no formulário dados sensíveis do seu caso.',
      },
      {
        name: 'mensagemSucesso',
        label: 'Mensagem depois de enviar',
        type: 'text',
        localized: true,
        defaultValue: 'Obrigado. A sua mensagem foi enviada e responderemos com a maior brevidade possível.',
      },
      {
        name: 'camposDepoisMensagem',
        label: 'Campos depois de «Mensagem»',
        type: 'array',
        // Nome curto na base: o índice da tabela de versões passava dos 63 caracteres do Postgres.
        dbName: 'contactos_campos_extra',
        labels: { singular: 'Campo', plural: 'Campos' },
        admin: { description: 'Crie campos adicionais no formulário, depois de «Mensagem» e antes do consentimento. As respostas seguem no email.' },
        fields: [
          { name: 'titulo', label: 'Título do campo', type: 'text', required: true, maxLength: 80 },
          { name: 'tipo', label: 'Tipo de retângulo', type: 'select', defaultValue: 'linha', options: [{ label: 'Uma linha', value: 'linha' }, { label: 'Texto longo', value: 'texto' }] },
          { name: 'obrigatorio', label: 'Obrigatório', type: 'checkbox', defaultValue: false },
        ],
      },
    ], { label: 'Formulário' }),
    caixa([
      { name: 'migalhasParaTitulo', label: 'Migalhas para «Contactos» (px)', type: 'number', min: 0, max: 240, defaultValue: 24 },
      { name: 'tituloParaEscritorios', label: '«Contactos» para escritórios (px)', type: 'number', min: 0, max: 240, defaultValue: 32 },
      { name: 'escritoriosParaLinha', label: 'Escritórios para linha divisória (px)', type: 'number', min: 0, max: 240, defaultValue: 64 },
      { name: 'linhaParaTituloFormulario', label: 'Linha divisória para título do formulário (px)', type: 'number', min: 0, max: 240, defaultValue: 48 },
      { name: 'tituloParaIntroducao', label: 'Título para texto de introdução (px)', type: 'number', min: 0, max: 160, defaultValue: 12 },
      { name: 'introducaoParaCampos', label: 'Introdução para Nome e Email (px)', type: 'number', min: 0, max: 240, defaultValue: 32 },
      { name: 'mensagemParaConsentimento', label: 'Mensagem para consentimento (px)', type: 'number', min: 0, max: 240, defaultValue: 24 },
      { name: 'consentimentoParaEnviar', label: 'Consentimento para «Enviar» (px)', type: 'number', min: 0, max: 240, defaultValue: 24 },
      { name: 'enviarParaRodape', label: '«Enviar» para início do rodapé (px)', type: 'number', min: 0, max: 320, defaultValue: 64 },
      { name: 'espessuraLinha', label: 'Espessura da linha divisória (px)', type: 'number', min: 1, max: 12, defaultValue: 1 },
      { name: 'cantoSuperiorEsquerdo', label: 'Canto superior esquerdo dos campos (px)', type: 'number', min: 0, max: 48, defaultValue: 4 },
      { name: 'cantoSuperiorDireito', label: 'Canto superior direito dos campos (px)', type: 'number', min: 0, max: 48, defaultValue: 4 },
      { name: 'cantoInferiorDireito', label: 'Canto inferior direito dos campos (px)', type: 'number', min: 0, max: 48, defaultValue: 4 },
      { name: 'cantoInferiorEsquerdo', label: 'Canto inferior esquerdo dos campos (px)', type: 'number', min: 0, max: 48, defaultValue: 4 },
    ], { label: 'Espaçamentos, linha e cantos' }),
    // Fundo da página (pedido de 16-12-2026): cor ou fotografia por trás do conteúdo, com transparência.
    fundoDaPagina(),
  ],
}
