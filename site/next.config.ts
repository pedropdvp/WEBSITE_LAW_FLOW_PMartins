import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(__filename)

const nextConfig: NextConfig = {
  images: {
    localPatterns: [
      {
        pathname: '/api/media/file/**',
      },
    ],
  },
  webpack: (webpackConfig) => {
    webpackConfig.resolve.extensionAlias = {
      '.cjs': ['.cts', '.cjs'],
      '.js': ['.ts', '.tsx', '.js', '.jsx'],
      '.mjs': ['.mts', '.mjs'],
    }

    return webpackConfig
  },
  turbopack: {
    root: path.resolve(dirname),
  },
  poweredByHeader: false,
  async headers() {
    const security = [
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
      { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=()' },
      { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
      // A política CSP completa entra com o alojamento, depois de fechados os serviços externos.
      {
        key: 'Content-Security-Policy',
        value:
          "frame-ancestors 'self'; base-uri 'self'; form-action 'self' https://login.microsoftonline.com https://accounts.google.com; object-src 'none'" +
          // Em produção, o navegador pede tudo por HTTPS (mesmo ligações antigas em http://).
          (process.env.NODE_ENV === 'production' ? '; upgrade-insecure-requests' : ''),
      },
      ...(process.env.NODE_ENV === 'production'
        ? [{ key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' }]
        : []),
    ]
    return [
      { source: '/:path*', headers: security },
      // Site público: só carrega código e dados do próprio site. O Next precisa de scripts em linha
      // ('unsafe-inline'); o back-office fica de fora (o editor do Payload carrega de fora). Só em
      // produção: o modo de desenvolvimento do Next usa eval.
      ...(process.env.NODE_ENV === 'production'
        ? [
            {
              source: '/((?!admin|api/).*)',
              headers: [
                {
                  key: 'Content-Security-Policy',
                  value:
                    "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; " +
                    // Imagens e vídeos podem ter um endereço https escrito no back-office.
                    "img-src 'self' data: blob: https:; media-src 'self' https:; font-src 'self' data:; connect-src 'self'; " +
                    "frame-src 'self'; " +
                    security.find((h) => h.key === 'Content-Security-Policy')!.value,
                },
              ],
            },
          ]
        : []),
      // O back-office e as rotas de login nunca ficam em cache nem são indexados.
      {
        source: '/(admin|auth)/:path*',
        headers: [
          { key: 'Cache-Control', value: 'no-store' },
          { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
        ],
      },
    ]
  },
}

export default withPayload(nextConfig, { devBundleServerPackages: false })
