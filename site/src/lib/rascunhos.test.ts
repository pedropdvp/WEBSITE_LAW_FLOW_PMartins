import type { Access, Field } from 'payload'
import { describe, expect, it } from 'vitest'

import { Agendamentos } from '@/collections/Agendamentos'
import { Rascunhos } from '@/collections/Rascunhos'

import { agendamentosParaCSV, celulaCSV, diaLisboaParaUTC, telefoneCSV } from './agendamentos'
import { compararDocs, diffPalavras, lexicalParaTexto } from './rascunhos'

const lexical = (...paragrafos: string[]) => ({
  root: { type: 'root', children: paragrafos.map((t) => ({ type: 'paragraph', children: [{ type: 'text', text: t }] })) },
})

const CAMPOS: Field[] = [
  { name: 'avisoRascunho', type: 'ui', admin: { components: { Field: 'x' } } },
  { name: 'titulo', label: 'Título', type: 'text' },
  { name: 'visivel', label: 'Visível', type: 'checkbox' },
  { name: 'corpo', label: 'Texto', type: 'richText' },
  { type: 'row', fields: [{ name: 'tipo', type: 'select', options: [{ label: 'Opinião', value: 'opiniao' }, { label: 'Alerta', value: 'alerta' }] }] },
  { name: 'faq', label: 'Perguntas', type: 'array', fields: [{ name: 'pergunta', label: 'Pergunta', type: 'text' }] },
]

describe('Rascunhos: o que muda entre o publicado e o rascunho', () => {
  it('lê o texto de um campo formatado (Lexical), um parágrafo por linha', () => {
    expect(lexicalParaTexto(lexical('Primeiro.', 'Segundo.'))).toBe('Primeiro.\nSegundo.')
    expect(lexicalParaTexto(null)).toBe('')
  })

  it('só lista os campos que mudam, com rótulos legíveis e o caminho das listas', () => {
    const antes = { id: 1, titulo: 'Imigração', visivel: true, corpo: lexical('Texto antigo.'), tipo: 'opiniao', faq: [{ pergunta: 'Quanto custa?' }] }
    const depois = { id: 1, titulo: 'Imigração', visivel: false, corpo: lexical('Texto novo.'), tipo: 'alerta', faq: [{ pergunta: 'Quanto custa?' }, { pergunta: 'Quanto demora?' }] }
    expect(compararDocs(CAMPOS, antes, depois)).toEqual([
      { campo: 'Visível', antes: 'Sim', depois: 'Não' },
      { campo: 'Texto', antes: 'Texto antigo.', depois: 'Texto novo.' },
      { campo: 'Tipo', antes: 'Opinião', depois: 'Alerta' },
      { campo: 'Perguntas 2 › Pergunta', antes: '', depois: 'Quanto demora?' },
    ])
  })

  it('conteúdo novo (sem versão publicada): tudo aparece como "depois"', () => {
    expect(compararDocs(CAMPOS, null, { titulo: 'Novo' })).toEqual([{ campo: 'Título', antes: '', depois: 'Novo' }])
  })

  it('realça palavra a palavra o que sai e o que entra', () => {
    expect(diffPalavras('marque a sua consulta', 'marque já a sua consulta')).toEqual([
      { tipo: 'igual', texto: 'marque ' },
      { tipo: 'adicionado', texto: 'já ' },
      { tipo: 'igual', texto: 'a sua consulta' },
    ])
    const d = diffPalavras('um dois', 'um três')
    expect(d.filter((p) => p.tipo === 'removido').map((p) => p.texto).join('')).toBe('dois')
    expect(d.filter((p) => p.tipo === 'adicionado').map((p) => p.texto).join('')).toBe('três')
  })

  it('só o Sócio lê os pedidos; ninguém os cria, altera ou apaga à mão', () => {
    const socio = { req: { user: { id: 1, collection: 'users', tipo: 'interno', perfil: 'socio' } } }
    const advogado = { req: { user: { id: 2, collection: 'users', tipo: 'interno', perfil: 'advogado' } } }
    const a = Rascunhos.access as Record<string, Access>
    expect(a.read(socio as never)).toBe(true)
    expect(a.read(advogado as never)).toBe(false)
    for (const op of ['create', 'update', 'delete']) expect(a[op](socio as never)).toBe(false)
  })
})

describe('Agendamentos', () => {
  const socio = { req: { user: { id: 1, collection: 'users', tipo: 'interno', perfil: 'socio' } } }
  const advogado = { req: { user: { id: 2, collection: 'users', tipo: 'interno', perfil: 'advogado' } } }
  const assistente = { req: { user: { id: 3, collection: 'users', tipo: 'interno', perfil: 'assistente' } } }
  const a = Agendamentos.access as Record<string, Access>

  it('o Sócio vê todos; Advogado e Assistente só os seus; o público nenhum', () => {
    expect(a.read(socio as never)).toBe(true)
    expect(a.read(advogado as never)).toEqual({ responsavel: { equals: 2 } })
    expect(a.read(assistente as never)).toEqual({ responsavel: { equals: 3 } })
    expect(a.read({ req: { user: null } } as never)).toBe(false)
    expect(a.delete(advogado as never)).toBe(false)
  })

  it('dias em hora de Lisboa: inverno UTC+0, verão UTC+1, fim de dia exclusivo', () => {
    expect(diaLisboaParaUTC('2026-01-15').toISOString()).toBe('2026-01-15T00:00:00.000Z')
    expect(diaLisboaParaUTC('2026-07-15').toISOString()).toBe('2026-07-14T23:00:00.000Z')
    expect(diaLisboaParaUTC('2026-07-15', true).toISOString()).toBe('2026-07-15T23:00:00.000Z')
  })

  it('CSV para Excel: BOM, separador ";", aspas e proteção contra fórmulas', () => {
    expect(celulaCSV('=SOMA(A1)')).toBe("'=SOMA(A1)")
    expect(celulaCSV('-2+3')).toBe("'-2+3")
    expect(celulaCSV('+351 912 345 678')).toBe('+351 912 345 678')
    expect(telefoneCSV('+351912345678')).toBe('+351 912 345 678')
    expect(celulaCSV('a;b')).toBe('"a;b"')
    expect(celulaCSV('diz "olá"')).toBe('"diz ""olá"""')
    const csv = agendamentosParaCSV([
      { inicio: '2026-07-15T09:30:00.000Z', duracao: 60, estado: 'realizado', modalidade: 'video', nome: 'Ana', responsavel: { nome: 'Dr. X' } },
    ])
    expect(csv.startsWith(String.fromCharCode(0xfeff) + 'Data;Hora;')).toBe(true)
    expect(csv).toContain('15/07/2026;10:30;60;Realizado;Videochamada;')
    expect(csv).toContain(';Dr. X;Ana;')
  })
})

describe('Agendamento nos menus', () => {
  it('reconhece os endereços da página Agendamento (e só esses)', async () => {
    const { ehAgendamento, MENUS_COM_AGENDAMENTO } = await import('./paginas-fixas')
    for (const e of ['/agendamento', '/agendamento/', ' /agendamento ', '/agendamento#passo-1', '/agendamento?area=x']) expect(ehAgendamento(e), e).toBe(true)
    for (const e of ['/agendamentos', '/contactos#formulario', 'https://outro.pt/agendamento', '']) expect(ehAgendamento(e), e).toBe(false)
    expect(MENUS_COM_AGENDAMENTO).toEqual(['menu-topo', 'menu-rodape'])
  })
})

describe('Links: onde se edita o conteúdo do destino', () => {
  it('liga cada destino do site ao conteúdo no back-office', async () => {
    const { destinoNoBackoffice } = await import('./destino-link')
    expect(destinoNoBackoffice('/politica-de-cookies')).toEqual({ tipo: 'documento', colecao: 'paginas', slug: 'politica-de-cookies' })
    expect(destinoNoBackoffice('/politica-de-privacidade/')).toEqual({ tipo: 'documento', colecao: 'paginas', slug: 'politica-de-privacidade' })
    expect(destinoNoBackoffice('/contactos#formulario')).toEqual({ tipo: 'global', slug: 'pagina-contactos', rotulo: 'Contactos' })
    expect(destinoNoBackoffice('/')).toEqual({ tipo: 'global', slug: 'inicio', rotulo: 'Início' })
    expect(destinoNoBackoffice('/equipa/ana-ferreira')).toEqual({ tipo: 'documento', colecao: 'advogados', slug: 'ana-ferreira' })
    expect(destinoNoBackoffice('/equipa')).toEqual({ tipo: 'lista', colecao: 'advogados', rotulo: 'Equipa' })
    expect(destinoNoBackoffice('https://linkedin.com/x')).toEqual({ tipo: 'externo' })
    expect(destinoNoBackoffice('mailto:geral@escritorio-exemplo.pt')).toEqual({ tipo: 'externo' })
    expect(destinoNoBackoffice('/mapa-do-site')?.tipo).toBe('automatica')
  })
})

describe('Menu do site (Menus)', () => {
  it('reconhece o mesmo destino com ou sem barra, # ou ?', async () => {
    const { caminhoDe, mesmoDestino, temMenu } = await import('./menu-site')
    expect(caminhoDe('/equipa/')).toBe('/equipa')
    expect(caminhoDe('/')).toBe('/')
    expect(mesmoDestino('/contactos#formulario', '/contactos')).toBe(true)
    expect(mesmoDestino('/equipa', '/equipa/x')).toBe(false)
    expect(temMenu(['rodape-legal'])).toBe(false)
    expect(temMenu(['botoes-404', 'menu-rodape'])).toBe(true)
  })

  it('em Links, as entradas do menu só se gravam pelo quadro «Menu do site» (o seed passa)', async () => {
    const { Links } = await import('@/collections/Links')
    const [guarda] = Links.hooks?.beforeChange as ((a: unknown) => unknown)[]
    const socio = { id: 1, collection: 'users', tipo: 'interno', perfil: 'socio' }
    const correr = (data: unknown, context = {}, user: unknown = socio, originalDoc?: unknown) => () => guarda({ data, originalDoc, context, req: { user } })
    expect(correr({ locais: ['menu-topo'] })).toThrow(/Menu do site/)
    expect(correr({ rotulo: 'X' }, {}, socio, { locais: ['menu-rodape'] })).toThrow(/Menu do site/)
    expect(correr({ locais: ['menu-topo'] }, { menuDoSite: true })).not.toThrow()
    expect(correr({ locais: ['menu-topo'] }, {}, null)).not.toThrow()
    expect(correr({ locais: ['rodape-legal'] })).not.toThrow()
  })

  it('as páginas de lista ignoram o texto provisório do seed', async () => {
    const { ehTextoProvisorio, PAGINAS_DE_LISTA, FORA_DA_LISTA_PAGINAS } = await import('./paginas-fixas')
    expect(ehTextoProvisorio('Lorem ipsum dolor sit amet')).toBe(true)
    expect(ehTextoProvisorio('Os nossos artigos')).toBe(false)
    expect(Object.keys(PAGINAS_DE_LISTA)).toEqual(['artigos', 'equipa', 'areas-de-pratica'])
    expect(FORA_DA_LISTA_PAGINAS).toEqual(expect.arrayContaining(['equipa', 'areas-de-pratica', 'artigos']))
  })
})
