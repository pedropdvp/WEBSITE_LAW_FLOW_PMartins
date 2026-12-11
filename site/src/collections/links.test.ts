import type { SelectField, TextField } from 'payload'
import { describe, expect, it } from 'vitest'

import { Links } from './Links'

const campo = <T,>(nome: string) => Links.fields.find((f) => 'name' in f && f.name === nome) as T

describe('Links: lista única das ligações do site', () => {
  it('tem "Visível" (padrão do back-office), texto, destino, sítios e ordem', () => {
    const nomes = Links.fields.map((f) => ('name' in f ? f.name : ''))
    expect(nomes).toEqual(expect.arrayContaining(['visivel', 'rotulo', 'endereco', 'locais', 'ordem', 'estilo']))
  })

  it('cobre todos os sítios do site onde há links', () => {
    const locais = campo<SelectField>('locais')
    expect(locais.hasMany).toBe(true)
    const valores = (locais.options as { value: string }[]).map((o) => o.value)
    expect(valores).toEqual(['menu-topo', 'menu-rodape', 'rodape-legal', 'redes-sociais', 'botao-topo', 'botoes-destaque', 'botoes-404'])
  })

  it('aceita caminhos do site, https, mailto e tel; recusa o resto', () => {
    const validar = campo<TextField>('endereco').validate as (v: unknown) => true | string
    for (const bom of ['/', '/equipa', 'https://www.linkedin.com/company/escritorio-exemplo/', 'mailto:geral@escritorio-exemplo.pt', 'tel:+351 910 707 311']) {
      expect(validar(bom)).toBe(true)
    }
    for (const mau of ['www.exemplo.pt', 'http://exemplo.pt', '//exemplo.pt', 'javascript:alert(1)', '']) {
      expect(validar(mau)).not.toBe(true)
    }
  })
})

describe('Redes Sociais (Definições)', () => {
  it('reconhece a rede pelo endereço', async () => {
    const { redePorEndereco } = await import('@/lib/site-data')
    expect(redePorEndereco('https://www.linkedin.com/company/escritorio-exemplo/')).toBe('linkedin')
    expect(redePorEndereco('https://www.facebook.com/escritorioexemplo')).toBe('facebook')
    expect(redePorEndereco('https://www.tiktok.com/@escritorioexemplo')).toBe('tiktok')
    expect(redePorEndereco('https://x.com/escritorioexemplo')).toBe('x')
    expect(redePorEndereco('https://exemplo.pt/linkedin.com')).toBeNull()
    // site-data carrega o Payload: com os outros testes em paralelo demora mais de 5 s.
  }, 30_000)

  it('rede personalizada pede um logotipo quadrado com as medidas do LinkedIn', async () => {
    const { ICONE_REDE, REDES_SOCIAIS } = await import('./RedesSociais')
    expect(REDES_SOCIAIS.map((r) => r.value)).toEqual(expect.arrayContaining(['facebook', 'tiktok', 'personalizada']))
    expect(ICONE_REDE).toEqual({ mostrado: 20, minimo: 40, recomendado: 64 })
  })
})
