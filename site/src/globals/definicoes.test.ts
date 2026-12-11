import type { CollectionBeforeChangeHook, Field } from 'payload'
import { describe, expect, it } from 'vitest'

import { Paginas } from '@/collections/Paginas'
import { FORA_DA_LISTA_PAGINAS } from '@/lib/paginas-fixas'

import { Cabecalho } from './Cabecalho'
import { Fundo } from './Fundo'
import { Inicio } from './Inicio'
import { contrastFailures } from './Tema'
import { CORES_INICIAIS } from './tema-inicial'

/** Todos os campos com nome, também dentro de linhas, grupos, secções e separadores. */
const campos = (fs: Field[]): Field[] =>
  fs.flatMap((f) => {
    if ('tabs' in f && Array.isArray(f.tabs)) return f.tabs.flatMap((t) => campos(t.fields))
    return 'fields' in f && Array.isArray(f.fields) ? [...('name' in f ? [f] : []), ...campos(f.fields)] : [f]
  })

describe('Definições > Tema: cores iniciais', () => {
  it('as cores iniciais passam a validação de contraste AA nos dois modos', () => {
    expect(contrastFailures(CORES_INICIAIS as unknown as Record<string, Record<string, string>>)).toEqual([])
  })
})

describe('Menus: páginas com botão próprio', () => {
  it('a lista Menu esconde Sobre Nós, Contactos, Artigos, Agendamento e as duas políticas (editam-se em Links)', async () => {
    const filtro = Paginas.admin?.baseFilter as () => { slug: { not_in: string[] } }
    const { slug } = filtro()
    expect(slug.not_in).toEqual(expect.arrayContaining(['sobre-nos', 'contactos', 'artigos', 'agendamento']))
    expect(slug.not_in).toEqual(expect.arrayContaining(['politica-de-cookies', 'politica-de-privacidade']))
    expect(slug.not_in).toEqual([...FORA_DA_LISTA_PAGINAS])
  })

  it('o endereço de uma página fixa não muda; o das outras páginas sim', () => {
    const [slugFixo] = Paginas.hooks?.beforeChange as CollectionBeforeChangeHook[]
    const correr = (antes: string, depois: string) =>
      slugFixo({ data: { slug: depois }, originalDoc: { slug: antes } } as unknown as Parameters<CollectionBeforeChangeHook>[0])
    expect(() => correr('sobre-nos', 'quem-somos')).toThrow(/fixo/)
    expect(() => correr('sobre-nos', 'sobre-nos')).not.toThrow()
    expect(() => correr('honorarios', 'precos')).not.toThrow()
  })
})

describe('Definições > Cabeçalho', () => {
  const porNome = Object.fromEntries(campos(Cabecalho.fields).filter((f) => 'name' in f).map((f) => [(f as { name: string }).name, f]))

  it('fica em Definições e tudo aparece por defeito (os dois modos de cor)', () => {
    expect(Cabecalho.admin?.group).toBe('Definições')
    for (const nome of ['logotipoVisivel', 'menuVisivel', 'pesquisaVisivel', 'botaoMarcarVisivel', 'botaoTemaVisivel', 'idiomaVisivel', 'pt', 'en', 'fr', 'es', 'zh']) {
      expect((porNome[nome] as { defaultValue?: unknown }).defaultValue, nome).toBe(true)
    }
    expect((porNome.modosCor as { defaultValue?: unknown }).defaultValue).toBe('ambos')
  })

  it('o menu fica no topo por defeito; pode passar a painel à esquerda ou à direita', () => {
    const posicao = porNome.posicaoMenu as { defaultValue?: unknown; options: { value: string }[] }
    expect(posicao.defaultValue).toBe('topo')
    expect(posicao.options.map((o) => o.value)).toEqual(['topo', 'esquerda', 'direita'])
    for (const nome of ['contactosVisivel', 'visiteNosVisivel']) {
      const campo = porNome[nome] as { defaultValue?: unknown; admin?: { condition?: (d: unknown, s: unknown) => boolean } }
      expect(campo.defaultValue, nome).toBe(true)
      // Os blocos do painel só aparecem no back-office com o painel lateral escolhido.
      expect(campo.admin?.condition?.({}, { posicaoMenu: 'topo' }), nome).toBe(false)
      expect(campo.admin?.condition?.({}, { posicaoMenu: 'esquerda' }), nome).toBe(true)
    }
  })

  it('estilo da barra: clássica, opaca e com vidro por defeito; transparência de 0 a 100', () => {
    const estilo = porNome.estiloBarra as { defaultValue?: unknown; options: { value: string }[] }
    expect(estilo.defaultValue).toBe('classica')
    expect(estilo.options.map((o) => o.value)).toEqual(['classica', 'flutuante'])
    const transp = porNome.transparenciaBarra as { defaultValue?: unknown; min?: number; max?: number; validate: (v: unknown) => true | string }
    expect([transp.defaultValue, transp.min, transp.max]).toEqual([0, 0, 100])
    expect(transp.validate(90)).toBe(true)
    expect(transp.validate(120)).not.toBe(true)
    expect((porNome.desfoqueBarra as { defaultValue?: unknown }).defaultValue).toBe(true)
    expect((porNome.menuMaiusculas as { defaultValue?: unknown }).defaultValue).toBe(false)
  })

  it('só o sócio altera; o site lê sem sessão', () => {
    const ler = Cabecalho.access?.read as (a: { req: { user: unknown } }) => boolean
    const alterar = Cabecalho.access?.update as (a: { req: { user: unknown } }) => boolean
    expect(ler({ req: { user: null } })).toBe(true)
    expect(alterar({ req: { user: null } })).toBe(false)
  })
})

describe('Definições > Fundo: vídeo por trás de todo o site', () => {
  const porNome = Object.fromEntries(campos(Fundo.fields).filter((f) => 'name' in f).map((f) => [(f as { name: string }).name, f]))
  type Validar = (v: unknown, o: { siblingData: Record<string, unknown>; req?: unknown }) => true | string | Promise<true | string>

  it('o tipo de fundo inclui o vídeo', () => {
    expect((porNome.tipo as { options: { value: string }[] }).options.map((o) => o.value)).toEqual(['tema', 'cor', 'fotografia', 'video'])
  })

  it('com vídeo, a imagem de capa é obrigatória', async () => {
    const validar = (porNome.capaVideo as { validate: Validar }).validate
    expect(await validar(null, { siblingData: { tipo: 'video' } })).not.toBe(true)
    expect(await validar(null, { siblingData: { tipo: 'fotografia' } })).toBe(true)
  })

  it('com vídeo, é preciso o ficheiro ou o endereço', async () => {
    const validar = (porNome.video as { validate: Validar }).validate
    expect(await validar(null, { siblingData: { tipo: 'video' } })).not.toBe(true)
    expect(await validar(null, { siblingData: { tipo: 'cor' } })).toBe(true)
  })

  it('véu do primeiro ecrã entre 40% e 70%; por trás do texto pelo menos 80% (vídeo e fotografia em todo o site)', () => {
    const topo = (porNome.veuTopo as { validate: Validar }).validate
    expect(topo(30, { siblingData: { tipo: 'video' } })).not.toBe(true)
    expect(topo(40, { siblingData: { tipo: 'video' } })).toBe(true)
    expect(topo(75, { siblingData: { tipo: 'video' } })).not.toBe(true)
    const veu = (porNome.veu as { validate: Validar }).validate
    expect(veu(70, { siblingData: { tipo: 'video' } })).not.toBe(true)
    expect(veu(85, { siblingData: { tipo: 'video' } })).toBe(true)
    expect(veu(70, { siblingData: { tipo: 'fotografia', todoOSite: true } })).not.toBe(true)
    expect(veu(40, { siblingData: { tipo: 'fotografia', todoOSite: false } })).toBe(true)
  })

  it('no telemóvel, só a capa por defeito', () => {
    expect((porNome.videoNoTelemovel as { defaultValue: (a: { locale: string }) => unknown }).defaultValue({ locale: 'pt' })).toBe(false)
  })
})

describe('Menus > Início > Destaque: vídeo visível', () => {
  it('o vídeo do destaque pode ser desligado sem o apagar (ligado por defeito)', () => {
    const campo = campos(Inicio.fields).find((f) => 'name' in f && f.name === 'videoVisivel') as { type: string; defaultValue?: unknown } | undefined
    expect(campo?.type).toBe('checkbox')
    expect(campo?.defaultValue).toBe(true)
  })
})
