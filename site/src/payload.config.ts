import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob'
import path from 'path'
import { buildConfig, type CollectionConfig, type GlobalConfig } from 'payload'
import sharp from 'sharp'
import { fileURLToPath } from 'url'

import { withModulo, withModuloGlobal } from './access/modulos'
import { Advogados } from './collections/Advogados'
import { Areas } from './collections/Areas'
import { Artigos } from './collections/Artigos'
import { Documentos } from './collections/Documentos'
import { Escritorios } from './collections/Escritorios'
import { Cobrancas, OpcoesMensais } from './collections/Faturacao'
import { Media, MEDIA_MAX_MB } from './collections/Media'
import { Organizacoes } from './collections/Organizacoes'
import { Paginas } from './collections/Paginas'
import { Redirecionamentos } from './collections/Redirecionamentos'
import { RedesSociais } from './collections/RedesSociais'
import { RegistosAuditoria } from './collections/RegistosAuditoria'
import { Users } from './collections/Users'
import { Links } from './collections/Links'
import { Cabecalho } from './globals/Cabecalho'
import { Botoes } from './globals/Botoes'
import { Emails } from './globals/Emails'
import { Fundo } from './globals/Fundo'
import { Idiomas } from './globals/Idiomas'
import { Inicio } from './globals/Inicio'
import { Marca } from './globals/Marca'
import { PaginaContactos } from './globals/PaginaContactos'
import { Plataforma } from './globals/Plataforma'

import { Rodape } from './globals/Rodape'
import { Tema } from './globals/Tema'
import { TextosSite } from './globals/TextosSite'
import { auditCollectionChange, auditCollectionDelete } from './hooks/audit'
import { fecharRascunhoEliminado, registarRascunho } from './hooks/rascunhos'
import { comEstadoTraducao, obrigatoriosSoNoPT } from './fields/localizacao'
import { withRevisaoTraducao, withRevisaoTraducaoGlobal } from './hooks/revisao-traducao'
import { Traducoes } from './collections/Traducoes'
import { Rascunhos } from './collections/Rascunhos'
import { Agendamentos } from './collections/Agendamentos'
import { nobody } from './access/roles'
import { ptPT } from './i18n/pt-PT'
import { emailPeloBackoffice } from './lib/email-smtp'
import { assertSafeConfig, env } from './lib/env'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

assertSafeConfig()

/**
 * Auditoria em todas as coleções, exceto no próprio registo e nos pedidos de
 * aprovação (escritos pelo servidor; a publicação do conteúdo já fica registada).
 */
function withAudit(c: CollectionConfig): CollectionConfig {
  if (c.slug === RegistosAuditoria.slug || c.slug === Rascunhos.slug) return c
  return {
    ...c,
    hooks: {
      ...c.hooks,
      afterChange: [...(c.hooks?.afterChange ?? []), auditCollectionChange],
      afterDelete: [...(c.hooks?.afterDelete ?? []), auditCollectionDelete],
    },
  }
}

/** Página do site que mostra cada coleção ou global na pré-visualização. */
function caminhoPrevia(slug: string | undefined, data: Record<string, unknown> | undefined): string {
  const s = typeof data?.slug === 'string' ? data.slug : ''
  switch (slug) {
    case 'paginas':
      return s ? `/${s}` : '/'
    case 'advogados':
      return s ? `/equipa/${s}` : '/equipa'
    case 'areas':
      return s ? `/areas-de-pratica/${s}` : '/areas-de-pratica'
    case 'artigos':
      return s ? `/artigos/${s}` : '/artigos'
    case 'pagina-contactos':
      return '/contactos'
    default:
      return '/'
  }
}

/** Barra de cada lista: "Criar novo" e as ações em massa, abaixo da pesquisa (BarraLista.tsx). */
function withBarraLista(c: CollectionConfig): CollectionConfig {
  const barra = {
    path: '@/components/admin/BarraLista#BarraLista',
    clientProps: { slug: c.slug, semEdicao: Boolean(c.disableBulkEdit) },
  }
  return {
    ...c,
    admin: {
      ...c.admin,
      components: {
        ...c.admin?.components,
        beforeListTable: [...(c.admin?.components?.beforeListTable ?? []), barra],
      },
    },
  }
}

/**
 * Coleções com rascunhos: "Publicar alterações" só aparece ao Sócio
 * (BotaoPublicar.tsx) e cada rascunho de um Advogado ou Assistente abre um
 * pedido em Definições > Rascunhos (hooks/rascunhos.ts).
 */
function withAprovacao(c: CollectionConfig): CollectionConfig {
  const drafts = typeof c.versions === 'object' && Boolean(c.versions.drafts)
  if (!drafts) return c
  return {
    ...c,
    hooks: {
      ...c.hooks,
      afterChange: [...(c.hooks?.afterChange ?? []), registarRascunho],
      afterDelete: [...(c.hooks?.afterDelete ?? []), fecharRascunhoEliminado],
    },
    admin: {
      ...c.admin,
      components: {
        ...c.admin?.components,
        edit: { ...c.admin?.components?.edit, PublishButton: '@/components/admin/BotaoPublicar#BotaoPublicar' },
      },
    },
  }
}

/**
 * Coleções e globais dos grupos MENUS e DEFINIÇÕES: o "Editar" passa do
 * separador do topo para a barra do "Guardar", à esquerda dele
 * (EditarJunto.tsx). Com rascunhos, tem o estilo do "Guardar rascunho"; sem
 * eles, o do "Guardar". Os Links já têm a barra própria ("Editar Menu").
 */
// Os mesmos nomes de grupo de components/admin/identidade.tsx.
const GRUPOS_COM_EDITAR: unknown[] = ['Menus', 'Definições']
function botaoEditar(versions: CollectionConfig['versions'] | GlobalConfig['versions']) {
  const drafts = typeof versions === 'object' && Boolean(versions.drafts)
  return { path: '@/components/admin/EditarJunto#BotaoEditarAtivo', clientProps: { estilo: drafts ? 'secondary' : 'primary' } }
}
function withEditar(c: CollectionConfig): CollectionConfig {
  const edit = c.admin?.components?.edit
  // Sem «Editar» onde ninguém altera à mão (ex.: Rascunhos, que se aprovam ou rejeitam).
  if (!GRUPOS_COM_EDITAR.includes(c.admin?.group) || edit?.beforeDocumentControls?.length || c.access?.update === nobody) return c
  return {
    ...c,
    admin: {
      ...c.admin,
      components: {
        ...c.admin?.components,
        edit: { ...edit, beforeDocumentControls: [botaoEditar(c.versions)] },
      },
    },
  }
}
function withEditarGlobal(g: GlobalConfig): GlobalConfig {
  const elements = g.admin?.components?.elements
  if (!GRUPOS_COM_EDITAR.includes(g.admin?.group) || elements?.beforeDocumentControls?.length) return g
  return {
    ...g,
    admin: {
      ...g.admin,
      components: {
        ...g.admin?.components,
        elements: { ...elements, beforeDocumentControls: [botaoEditar(g.versions)] },
      },
    },
  }
}

/**
 * «‹ Voltar a …» por baixo do título de todas as fichas (pedido de 10-11-2026):
 * no espaço da descrição, que mantém a descrição de sempre (DescricaoComVoltar).
 * As listas com topo próprio (Equipa, Áreas, Artigos, Agendamentos, Redes
 * Sociais) mostram-no no seu componente.
 */
function withVoltar(c: CollectionConfig): CollectionConfig {
  if (c.admin?.components?.Description) return c
  const plural = typeof c.labels?.plural === 'string' ? c.labels.plural : c.slug
  return {
    ...c,
    admin: {
      ...c.admin,
      components: { ...c.admin?.components, Description: { path: '@/components/admin/DescricaoComVoltar#DescricaoComVoltar', clientProps: { rotulo: plural } } },
    },
  }
}
/** Páginas de Definições e Menus: «Voltar» só quando se chega de outro sítio (ex.: Links › «Editar página»). */
function withVoltarGlobal(g: GlobalConfig): GlobalConfig {
  const elements = g.admin?.components?.elements
  if (elements?.Description) return g
  return {
    ...g,
    admin: {
      ...g.admin,
      components: { ...g.admin?.components, elements: { ...elements, Description: { path: '@/components/admin/DescricaoComVoltar#DescricaoComVoltar', clientProps: { global: true } } } },
    },
  }
}

export default buildConfig({
  serverURL: env.serverURL,
  // Pedidos com cookies só são aceites a partir do próprio site.
  cors: [env.serverURL],
  csrf: [env.serverURL],
  admin: {
    user: Users.slug,
    meta: { titleSuffix: ' | Back-office' },
    // Perfil no topo: iniciais e "Perfil", sem Gravatar (o painel não envia
    // identificadores dos emails a terceiros, RGPD).
    avatar: { Component: '@/components/admin/BotoesTopo#PerfilTopo' },
    dateFormat: 'dd/MM/yyyy HH:mm',
    importMap: { baseDir: path.resolve(dirname) },
    // Modo escuro por defeito (src/proxy.ts) e botão claro/escuro no cabeçalho.
    theme: 'all',
    // Pré-visualização em direto: o site com os rascunhos, ao lado do formulário,
    // em telemóvel, tablet ou computador; atualiza-se a cada gravação.
    livePreview: {
      // Na língua que se está a editar; a coleção e o id servem para achar o slug quando ainda não há tradução.
      url: ({ data, collectionConfig, globalConfig, locale }) => {
        const q = new URLSearchParams({ caminho: caminhoPrevia(collectionConfig?.slug ?? globalConfig?.slug, data), lingua: locale?.code ?? 'pt' })
        if (collectionConfig?.slug && data?.id) {
          q.set('colecao', collectionConfig.slug)
          q.set('id', String(data.id))
        }
        return `${env.serverURL}/pre-visualizar?${q}`
      },
      collections: ['paginas', 'advogados', 'areas', 'artigos'],
      globals: ['inicio', 'pagina-contactos'],
      breakpoints: [
        { label: 'Telemóvel', name: 'telemovel', width: 390, height: 844 },
        { label: 'Tablet', name: 'tablet', width: 820, height: 1180 },
        { label: 'Computador', name: 'computador', width: 1440, height: 900 },
      ],
    },
    components: {
      providers: ['@/components/admin/MarcaAdmin#MarcaAdmin'],
      // Topo, como na MOZAI: Notificações (só o Sócio) · Modo · Local · Sair · Perfil
      // (o Perfil é o avatar). O Payload desenha as ações pela ordem inversa da lista.
      actions: [
        '@/components/admin/BotoesTopo#SairTopo',
        '@/components/admin/BotoesTopo#LocalTopo',
        '@/components/admin/TemaToggle#TemaToggle',
        '@/components/admin/NotificacoesTopo#NotificacoesTopo',
      ],
      // Menu lateral com a identidade da MOZAI (grupos com cor, ícones, perfil).
      Nav: '@/components/admin/MenuLateral#MenuLateral',
      // Painel com um retângulo de cor por área e as secções por ordem alfabética.
      views: { dashboard: { Component: '@/components/admin/Painel#Painel' } },
      beforeLogin: ['@/components/admin/LoginSSO'],
      graphics: { Logo: '@/components/admin/Logo' },
    },
  },
  i18n: {
    supportedLanguages: { pt: ptPT },
    fallbackLanguage: 'pt',
  },
  localization: {
    locales: [
      { code: 'pt', label: 'Português' },
      { code: 'en', label: 'English' },
      { code: 'fr', label: 'Français' },
      { code: 'es', label: 'Español' },
      { code: 'zh', label: '中文' },
    ],
    defaultLocale: 'pt',
    fallback: true,
  },
  collections: [
    Links,
    Paginas,
    Areas,
    Advogados,
    Artigos,
    Agendamentos,
    Media,
    Escritorios,
    Redirecionamentos,
    RedesSociais,
    Documentos,
    Users,
    Organizacoes,
    Rascunhos,
    RegistosAuditoria,
    OpcoesMensais,
    Cobrancas,
    Traducoes,
  ]
    // Campos traduzíveis obrigatórios só em PT (nas outras línguas, vazio = PT) e estado da tradução no topo (fields/localizacao.ts).
    .map((c): CollectionConfig => ({ ...c, fields: comEstadoTraducao(obrigatoriosSoNoPT(c.fields)) }))
    // Tradução por aprovar: estado depois de gravar e português no site (hooks/revisao-traducao.ts).
    .map(withRevisaoTraducao)
    .map(withAudit)
    .map(withBarraLista)
    .map(withAprovacao)
    .map(withEditar)
    .map(withVoltar)
    // Cada coleção só para quem tem a funcionalidade atribuída (lib/modulos.ts).
    .map(withModulo),
  globals: [Inicio, PaginaContactos, Emails, Cabecalho, Marca, Tema, Botoes, Fundo, Rodape, Idiomas, TextosSite, Plataforma]
    // Textos do site: sem painel de tradução (os textos estão em JSON; o próprio formulário mostra o texto por omissão de cada língua).
    .map((g): GlobalConfig => ({ ...g, fields: g.slug === TextosSite.slug ? g.fields : comEstadoTraducao(obrigatoriosSoNoPT(g.fields)) }))
    .map(withRevisaoTraducaoGlobal)
    .map(withEditarGlobal).map(withVoltarGlobal).map(withModuloGlobal),
  editor: lexicalEditor(),
  secret: env.payloadSecret,
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  db: postgresAdapter({
    pool: { connectionString: env.databaseURL },
    // Em desenvolvimento o esquema acompanha o código; em produção usam-se migrações.
    push: !env.isProduction,
  }),
  sharp,
  // Ficheiros no Vercel Blob quando o site corre no Vercel (BLOB_READ_WRITE_TOKEN);
  // sem ele (este computador), ficam nas pastas media e private-uploads.
  // Os ficheiros são sempre servidos através do Payload (/api/<coleção>/file/...),
  // com as regras de acesso: o endereço do Blob nunca chega ao navegador, e os
  // documentos privados só abrem a quem os pode ver.
  // Envio direto do navegador para o Blob: o Vercel não aceita pedidos acima de 4,5 MB.
  plugins: [
    vercelBlobStorage({
      enabled: Boolean(env.blobToken),
      token: env.blobToken,
      alwaysInsertFields: true,
      clientUploads: true,
      collections: { media: { prefix: 'media' }, documentos: { prefix: 'documentos' } },
    }),
  ],
  // Email (avisos de Contactos e dos pré-agendamentos) pelo fornecedor definido
  // no back-office (Definições > E-mails); sem ele, pelas variáveis SMTP_*; sem
  // nenhum, a mensagem fica só no registo do servidor. Ver lib/email-smtp.ts.
  email: emailPeloBackoffice,
  // Vídeos até 50 MB, escritos em ficheiro temporário em vez de memória.
  upload: { limits: { fileSize: MEDIA_MAX_MB * 1024 * 1024 }, useTempFiles: true },
  // Sem GraphQL: o site e o back-office usam só a API REST. Menos uma porta de
  // entrada (e a dependência graphql-scalars, com falha conhecida, fica inacessível).
  graphQL: { disable: true },
  telemetry: false,
})
