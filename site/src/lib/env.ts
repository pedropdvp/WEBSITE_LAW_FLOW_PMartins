/**
 * Leitura centralizada das variáveis de ambiente.
 * Nenhum segredo fica no código: tudo vem de .env.local (desenvolvimento)
 * ou das variáveis do alojamento (pré-produção e produção).
 */

const isProduction = process.env.NODE_ENV === 'production'

function list(value: string | undefined): string[] {
  return (value ?? '')
    .split(',')
    .map((v) => v.trim().toLowerCase())
    .filter(Boolean)
}

/** O pg já verifica o certificado nestes modos; dizê-lo evita o aviso e a mudança de significado numa versão futura. */
export const comSSLVerificado = (url: string) => url.replace(/([?&]sslmode=)(prefer|require|verify-ca)(?=&|$)/, '$1verify-full')

export const env = {
  isProduction,
  serverURL: (process.env.NEXT_PUBLIC_SERVER_URL ?? 'http://localhost:3000').replace(/\/$/, ''),
  payloadSecret: process.env.PAYLOAD_SECRET ?? '',
  databaseURL: comSSLVerificado(process.env.DATABASE_URL ?? ''),

  entra: {
    /** ID do inquilino (tenant) Microsoft Entra do escritório. */
    tenantId: process.env.ENTRA_TENANT_ID ?? '',
    clientId: process.env.ENTRA_CLIENT_ID ?? '',
    clientSecret: process.env.ENTRA_CLIENT_SECRET ?? '',
  },

  /** Login com Google (contas Gmail do escritório): cliente OAuth da Google Cloud. Ver docs/AUTENTICACAO.md. */
  google: {
    clientId: process.env.GOOGLE_CLIENT_ID ?? '',
    clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? '',
  },

  /**
   * Entrar com LawFlow (plano CRM/ERP, fase 3): um só login para o back-office e o
   * LawFlow (CRM/ERP do LexVision). Em desenvolvimento, o fornecedor de identidade local
   * da API do LexVision; em produção, o AWS Cognito. O perfil vem do LexVision, no
   * escritório ligado em Plataforma > Plano e funcionalidades (fase 4, auth/lawflow-escritorio.ts).
   */
  lawflow: {
    /** Emissor OIDC, por exemplo http://localhost:8080/oidc (descoberta em /.well-known/openid-configuration). */
    authority: (process.env.LAWFLOW_AUTHORITY ?? '').replace(/\/$/, ''),
    /** Cliente público (Authorization Code + PKCE), sem segredo. */
    clientId: process.env.LAWFLOW_CLIENT_ID ?? '',
    /** Origem da API do LexVision, por exemplo http://localhost:8080. */
    apiURL: (process.env.LAWFLOW_API_URL ?? '').replace(/\/$/, ''),
    /** Endereço do LawFlow (web), por exemplo http://localhost:5173: os menus CRM e ERP abrem-no (fase 4). */
    webURL: (process.env.LAWFLOW_WEB_URL ?? '').replace(/\/$/, ''),
    /**
     * Chave deste website para o Site → CRM (fase 5): criada pelo Administrador da Plataforma no LawFlow,
     * guardada só no servidor (Vercel, variável sensível). Diz ao LexVision qual é o escritório.
     */
    intakeKey: process.env.LAWFLOW_INTAKE_KEY ?? '',
  },

  /**
   * Envio de email, só quando o back-office não tem fornecedor (Definições >
   * E-mails > Fornecedor de e-mail), que tem prioridade. Sem nenhum dos dois, o
   * email fica só no registo do servidor (útil em desenvolvimento).
   */
  smtp: {
    host: process.env.SMTP_HOST ?? '',
    port: Number(process.env.SMTP_PORT ?? 465),
    user: process.env.SMTP_USER ?? '',
    pass: process.env.SMTP_PASS ?? '',
    /** Remetente das mensagens (tem de ser uma caixa do domínio do escritório). */
    from: process.env.SMTP_FROM ?? '',
    fromName: process.env.SMTP_FROM_NAME ?? 'Site Escritório Exemplo',
  },

  /**
   * Tradução automática (primeira versão, revista depois pela equipa). DeepL API Free:
   * gratuita até 500 000 caracteres por mês, servidores na UE. A chave fica só no servidor.
   * TRADUTOR=simulado (só em desenvolvimento) escreve «[EN] texto», para testar sem chave.
   */
  tradutor: {
    deeplKey: process.env.DEEPL_API_KEY?.trim() || '',
    simulado: !isProduction && process.env.TRADUTOR === 'simulado',
  },

  /** Vercel Blob (imagens, vídeos e documentos): o Vercel define esta variável ao ligar o armazenamento. */
  blobToken: process.env.BLOB_READ_WRITE_TOKEN || undefined,

  /** Horas de validade da sessão do back-office. */
  sessionMaxAgeHours: Number(process.env.SESSION_MAX_AGE_HOURS ?? 8),

  /**
   * Login por email e palavra-passe, antes de existir o registo da aplicação no
   * Entra: em desenvolvimento e na pré-produção (site fora do Google). Proibido
   * no site público.
   */
  allowLocalLogin: process.env.AUTH_ALLOW_LOCAL_LOGIN === 'true',

  /** Pré-produção: o site não é indexado (SITE_INDEXAR=false) e serve para mostrar ao escritório. */
  preProducao: process.env.SITE_INDEXAR === 'false',

  /** Domínios de email do escritório, usados pelo seed para a organização interna. */
  seedEmailDomains: list(process.env.AUTH_ALLOWED_EMAIL_DOMAINS),

  /** Emails externos convidados no Entra (ex.: Gmail), acrescentados pelo seed à organização. */
  seedGuestEmails: list(process.env.AUTH_ALLOWED_GUEST_EMAILS),
}

export function googleConfigured(): boolean {
  return Boolean(env.google.clientId && env.google.clientSecret)
}

export function lawflowConfigured(): boolean {
  return Boolean(env.lawflow.authority && env.lawflow.clientId && env.lawflow.apiURL && env.lawflow.webURL)
}

export function entraConfigured(): boolean {
  return Boolean(env.entra.tenantId && env.entra.clientId && env.entra.clientSecret)
}

export function assertSafeConfig(): void {
  if (!env.payloadSecret || env.payloadSecret.length < 32) {
    throw new Error('PAYLOAD_SECRET em falta ou com menos de 32 caracteres.')
  }
  if (env.isProduction && env.allowLocalLogin && !env.preProducao) {
    throw new Error('AUTH_ALLOW_LOCAL_LOGIN só é permitido em pré-produção (SITE_INDEXAR=false), nunca no site público.')
  }
  if (env.isProduction && lawflowConfigured() && ![env.lawflow.authority, env.lawflow.apiURL, env.lawflow.webURL].every((u) => u.startsWith('https://'))) {
    throw new Error('LAWFLOW_AUTHORITY, LAWFLOW_API_URL e LAWFLOW_WEB_URL têm de usar https em produção.')
  }
  if (env.isProduction && !env.serverURL.startsWith('https://')) {
    throw new Error('NEXT_PUBLIC_SERVER_URL tem de usar https em produção.')
  }
  // A palavra-passe da base de dados de desenvolvimento (docker-compose) nunca
  // pode chegar a produção: lá, a base de dados tem uma palavra-passe própria,
  // gerada para o efeito e guardada só nas variáveis do alojamento.
  if (env.isProduction && /std_dev_only/.test(env.databaseURL)) {
    throw new Error('DATABASE_URL de produção usa a palavra-passe de desenvolvimento. Gere uma palavra-passe própria.')
  }
}
