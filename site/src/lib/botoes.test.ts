import { describe, expect, it } from 'vitest'

import { botoesCSS, idBotaoPersonalizado, temAlteracoes } from './botoes'

describe('botoesCSS', () => {
  it('tudo em «Por defeito»: nenhum CSS, o site fica igual', () => {
    expect(botoesCSS(null)).toBe('')
    expect(botoesCSS({ todos: { forma: 'padrao', espessuraBorda: 'padrao', efeito: 'padrao' }, principais: {}, secundarios: {}, especificos: [] })).toBe('')
  })
  it('forma com os 4 cantos, borda e efeito em todos os botões', () => {
    const css = botoesCSS({ todos: { forma: 'arredondado', cantos: { superiorEsquerdo: 12, superiorDireito: 0, inferiorDireito: 6, inferiorEsquerdo: 99 }, espessuraBorda: '2', efeito: 'encolher' } })
    expect(css).toContain('.btn{border-radius:12px 0px 6px 48px!important;border-width:2px!important;border-style:solid!important}')
    expect(css).toContain('.btn:active{transform:scale(.96);filter:none}')
  })
  it('cores dos principais e um botão específico', () => {
    const css = botoesCSS({ principais: { corFundo: '#112233', corTexto: '#ffffff' }, especificos: [{ botao: 'contacto-enviar', forma: 'retangulo', efeito: 'escurecer' }, { botao: 'inexistente', forma: 'retangulo' }] })
    expect(css).toContain('.btn.btn-primary{background:#112233!important;color:#ffffff!important}')
    expect(css).toContain('.btn.btn-primary:hover{filter:brightness(.94)}')
    expect(css).toContain('.btn[data-botao="contacto-enviar"]{border-radius:0!important}')
    expect(css).toContain('.btn[data-botao="contacto-enviar"]:active{filter:brightness(.85);transform:none}')
    expect(css).not.toContain('inexistente')
  })
  it('cor inválida é ignorada', () => {
    expect(botoesCSS({ principais: { corFundo: 'red;}body{display:none' } })).toBe('')
  })
})

describe('catálogo dos botões', () => {
  it('cada botão do site está na lista do back-office, e vice-versa', async () => {
    const { readdirSync, readFileSync } = await import('node:fs')
    const { join } = await import('node:path')
    const { CATALOGO_BOTOES } = await import('./botoes-catalogo')
    const raiz = join(__dirname, '..')
    const ficheiros = (d: string): string[] =>
      readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? ficheiros(join(d, e.name)) : e.name.endsWith('.tsx') ? [join(d, e.name)] : []))
    const noSite = new Set<string>()
    for (const f of [...ficheiros(join(raiz, 'components/site')), ...ficheiros(join(raiz, 'app/(frontend)'))]) {
      for (const m of readFileSync(f, 'utf8').matchAll(/\bbotao="([a-z0-9-]+)"/g)) noSite.add(m[1])
    }
    expect([...noSite].sort()).toEqual(CATALOGO_BOTOES.map((b) => b.id).sort())
  })

  it('estiliza os botões criados pelo escritório pelo data-botao p-<id>', () => {
    const css = botoesCSS({ personalizados: [{ id: 'abc123', nome: 'Orçamento', texto: 'Pedir orçamento', link: '/contactos', forma: 'retangulo', corFundo: '#112233', efeito: 'afundar' }] })
    expect(css).toContain('.btn[data-botao="p-abc123"]{border-radius:0!important;background:#112233!important}')
    expect(css).toContain('.btn[data-botao="p-abc123"]:active{transform:translateY(1px);filter:none}')
  })

  it('ignora ids estranhos (nunca entram no seletor)', () => {
    expect(botoesCSS({ personalizados: [{ id: 'x"]{}', forma: 'retangulo' }] })).toBe('')
    expect(idBotaoPersonalizado('a"b')).toBeNull()
    expect(idBotaoPersonalizado('ab12')).toBe('p-ab12')
  })

  it('limita o CSS a uma zona (pré-visualização do back-office)', () => {
    const css = botoesCSS({ todos: { forma: 'retangulo' }, especificos: [{ botao: 'artigo-pdf', corTexto: '#000000' }] }, '.wsb-previa ')
    expect(css).toContain('.wsb-previa .btn{border-radius:0!important}')
    expect(css).toContain('.wsb-previa .btn[data-botao="artigo-pdf"]{color:#000000!important}')
    expect(css).not.toMatch(/(^|\})\.btn/)
  })

  it('sabe se um botão tem alguma escolha além de «Por defeito»', () => {
    expect(temAlteracoes({ forma: 'padrao', espessuraBorda: 'padrao', efeito: 'padrao' })).toBe(false)
    expect(temAlteracoes({ forma: 'padrao', corBorda: '#123456' })).toBe(true)
    expect(temAlteracoes({ efeito: 'nenhum' })).toBe(true)
    expect(temAlteracoes(null)).toBe(false)
  })
})
