import { NextRequest } from 'next/server'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'

import { proxy } from './proxy'

const tabela = [
  { de: '/antigo/pagina/', para: '/sobre-nos', tipo: '301' },
  { de: '/temporario', para: '/contactos#mapa', tipo: '302' },
  { de: '/pt/areas-antigas', para: '/areas-de-pratica', tipo: '301' },
  { de: '/ciclo', para: '/ciclo/', tipo: '301' },
  { de: '/fora', para: '/\t/outro.example', tipo: '301' },
]

beforeAll(() => {
  vi.stubGlobal('fetch', vi.fn(async (url: URL) => Response.json(String(url).includes('redirecionamentos') ? { docs: tabela } : {})))
})
afterAll(() => vi.unstubAllGlobals())

const pedir = (caminho: string) => proxy(new NextRequest(`https://site.example${caminho}`))

describe('Redirecionamentos do back-office (FUNC-01)', () => {
  it('301 do endereço antigo, com ou sem barra final, mantendo os parâmetros', async () => {
    for (const antigo of ['/antigo/pagina', '/antigo/pagina/']) {
      const r = await pedir(`${antigo}?utm_source=x`)
      expect(r.status).toBe(301)
      expect(r.headers.get('location')).toBe('https://site.example/sobre-nos?utm_source=x')
    }
  })

  it('302 quando é temporário; a âncora do destino mantém-se', async () => {
    const r = await pedir('/temporario')
    expect(r.status).toBe(302)
    expect(r.headers.get('location')).toBe('https://site.example/contactos#mapa')
  })

  it('o endereço antigo pode ter o prefixo /pt', async () => {
    expect((await pedir('/pt/areas-antigas')).headers.get('location')).toBe('https://site.example/areas-de-pratica')
  })

  it('não entra em ciclo nem sai do site', async () => {
    for (const c of ['/ciclo', '/fora']) expect((await pedir(c)).headers.get('location')).toBeNull()
  })

  it('os outros endereços seguem', async () => {
    expect((await pedir('/sobre-nos')).headers.get('location')).toBeNull()
  })
})
