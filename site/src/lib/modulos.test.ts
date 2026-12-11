import { describe, expect, it } from 'vitest'

import { hasPerfil, isAdmin, isSocio } from '@/access/roles'

import { linhasDoPeriodo, totais } from './faturacao'
import {
  caminhoDisponivel,
  CHAVES_MODULOS,
  entraNoBackoffice,
  limiteMenuTopoPara,
  MODULOS,
  moduloDe,
  podeUsar,
  predefinicaoDoPlano,
} from './modulos'

const u = (perfil: string, extra: Record<string, unknown> = {}) => ({ id: 1, collection: 'users', perfil, tipo: 'interno', ativo: true, ...extra })
const ligado = (...chaves: string[]) => ({ modulos: Object.fromEntries(chaves.map((c) => [c, true])) })

describe('Administrador da plataforma', () => {
  it('passa em todas as verificações de perfil', () => {
    expect(isAdmin(u('admin'))).toBe(true)
    expect(isSocio(u('admin'))).toBe(true)
    expect(hasPerfil(u('admin'), 'assistente')).toBe(true)
    expect(isAdmin(u('socio'))).toBe(false)
  })
  it('usa tudo, mesmo desligado, e sem limite de menus', () => {
    expect(entraNoBackoffice(u('admin'))).toBe(true)
    expect(podeUsar(u('admin'), {}, 'faturacao')).toBe(true)
    expect(limiteMenuTopoPara(u('admin'), { limiteMenuTopo: 5 })).toBeNull()
  })
  it('desativado ou externo deixa de ser Administrador', () => {
    expect(isAdmin(u('admin', { ativo: false }))).toBe(false)
    expect(entraNoBackoffice(u('admin', { tipo: 'externo' }))).toBe(false)
  })
})

describe('por defeito o cliente tem só o site básico', () => {
  it('ninguém do cliente entra no back-office sem o acesso dado pelo Administrador', () => {
    expect(entraNoBackoffice(u('socio'))).toBe(false)
    expect(podeUsar(u('socio', { modulos: ['menus'] }), ligado('menus'), 'menus')).toBe(false)
  })
  it('precisa das três coisas: acesso, funcionalidade ligada e atribuída', () => {
    const socio = u('socio', { acessoBackoffice: true, modulos: ['menus'] })
    expect(podeUsar(socio, ligado('menus'), 'menus')).toBe(true)
    expect(podeUsar(socio, ligado(), 'menus')).toBe(false)
    expect(podeUsar(socio, ligado('menus', 'equipa'), 'equipa')).toBe(false)
  })
  it('o plano Básico não liga nada e limita o menu a 5', () => {
    const p = predefinicaoDoPlano('basico')
    expect(p.limiteMenuTopo).toBe(5)
    expect(Object.values(p.modulos).some(Boolean)).toBe(false)
  })
  it('o Profissional liga textos, equipa, áreas e vídeos, até 10 menus', () => {
    const p = predefinicaoDoPlano('profissional')
    expect(p.limiteMenuTopo).toBe(10)
    expect(CHAVES_MODULOS.filter((c) => p.modulos[c])).toEqual(['menus', 'equipa', 'areas', 'media'])
  })
  it('o Personalizado liga tudo', () => {
    expect(Object.values(predefinicaoDoPlano('personalizado').modulos).every(Boolean)).toBe(true)
  })
})

describe('limite do menu do topo', () => {
  it('é o do plano; sem painel gravado, o do Básico', () => {
    const socio = u('socio', { acessoBackoffice: true })
    expect(limiteMenuTopoPara(socio, { limiteMenuTopo: 10 })).toBe(10)
    expect(limiteMenuTopoPara(socio, {})).toBe(5)
  })
  it('o Administrador pode autorizar um Sócio a passar o limite', () => {
    expect(limiteMenuTopoPara(u('socio', { acessoBackoffice: true, semLimiteMenus: true }), { limiteMenuTopo: 10 })).toBeNull()
  })
})

describe('cada secção do back-office pertence a uma funcionalidade', () => {
  it('todas as coleções e globais do cliente têm interruptor', () => {
    const colecoes = ['links', 'paginas', 'areas', 'advogados', 'artigos', 'agendamentos', 'media', 'escritorios', 'redirecionamentos', 'redes-sociais', 'documentos', 'users', 'organizacoes', 'rascunhos', 'registos-auditoria', 'opcoes-mensais', 'cobrancas']
    const globais = ['inicio', 'pagina-contactos', 'emails', 'cabecalho', 'marca', 'tema', 'rodape', 'idiomas']
    for (const c of colecoes) expect(moduloDe('colecao', c), c).not.toBeNull()
    for (const g of globais) expect(moduloDe('global', g), g).not.toBeNull()
    expect(moduloDe('global', 'plataforma')).toBeNull()
  })
  it('as chaves são únicas', () => {
    expect(new Set(MODULOS.map((m) => m.chave)).size).toBe(MODULOS.length)
  })
})

describe('site público', () => {
  it('Artigos e Agendamento desligados saem do site', () => {
    expect(caminhoDisponivel({}, '/artigos')).toBe(false)
    expect(caminhoDisponivel({}, '/artigos/um-artigo')).toBe(false)
    expect(caminhoDisponivel({}, '/agendamento?area=x')).toBe(false)
    expect(caminhoDisponivel(ligado('agendamento'), '/agendamento')).toBe(true)
  })
  it('as páginas do site básico ficam sempre', () => {
    expect(caminhoDisponivel({}, '/equipa')).toBe(true)
    expect(caminhoDisponivel({}, '/artigos-antigos')).toBe(true)
    expect(caminhoDisponivel({}, 'https://www.linkedin.com/company/x')).toBe(true)
  })
})

describe('faturação', () => {
  const opcoes = [
    { nome: 'Agendamento', precoMensal: 29.9, inicio: '2026-10-15T12:00:00.000Z' },
    { nome: 'Idiomas', precoMensal: 15, taxaIva: 23, inicio: '2026-12-01T12:00:00.000Z' },
    { nome: 'Área reservada', precoMensal: 40, inicio: '2026-01-01T12:00:00.000Z', fim: '2026-10-31T12:00:00.000Z' },
    { nome: 'Pesquisa', precoMensal: 10, inicio: '2026-01-01T12:00:00.000Z', estado: 'suspensa' as const },
  ]
  it('cobra no mês as opções contratadas nesse mês, sem as suspensas', () => {
    expect(linhasDoPeriodo(opcoes, '2026-11').map((l) => l.descricao)).toEqual(['Agendamento (2026-11)'])
    expect(linhasDoPeriodo(opcoes, '2026-10').map((l) => l.descricao)).toEqual(['Agendamento (2026-10)', 'Área reservada (2026-10)'])
  })
  it('calcula IVA e total ao cêntimo', () => {
    expect(totais([{ valor: 29.9, taxaIva: 23 }, { valor: 15, taxaIva: 23 }])).toEqual({ subtotal: 44.9, iva: 10.33, total: 55.23 })
  })
})
