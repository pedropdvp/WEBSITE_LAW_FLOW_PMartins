import type { MetadataRoute } from 'next'

import { absoluto, indexavel } from '@/lib/seo'

export const dynamic = 'force-dynamic'

/** Áreas que nunca são indexadas: back-office, API, pré-visualização e login. */
const PRIVADO = ['/admin', '/api/', '/pre-visualizar', '/auth/']

/**
 * robots.txt. Motores de pesquisa e assistentes de IA podem ler o site
 * público (para responderem com informação correta sobre o escritório e
 * citarem a fonte); nunca as áreas privadas. Em pré-produção
 * (SITE_INDEXAR=false) ou fora de produção, nada é indexado.
 */
export default function robots(): MetadataRoute.Robots {
  if (!indexavel()) return { rules: [{ userAgent: '*', disallow: '/' }] }
  const robosIA = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Google-Extended', 'Applebot-Extended']
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: PRIVADO },
      { userAgent: robosIA, allow: '/', disallow: PRIVADO },
    ],
    sitemap: absoluto('/sitemap.xml'),
    host: absoluto('/'),
  }
}
