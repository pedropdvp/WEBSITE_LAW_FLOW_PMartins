import { describe, expect, it } from 'vitest'

import { varsLetraRodape } from './letra-rodape'

describe('varsLetraRodape', () => {
  it('sem escolhas, nenhuma variável (o rodapé fica como está)', () => {
    expect(varsLetraRodape(null)).toEqual({})
    expect(varsLetraRodape({ titulosFonte: 'padrao', titulosCorClaro: null, menuCorEscuro: '' })).toEqual({})
  })
  it('fonte e cores válidas passam para variáveis', () => {
    expect(varsLetraRodape({ menuFonte: 'lora', menuCorClaro: '#112233', menuCorEscuro: '#ffeedd' })).toEqual({
      '--ftr-menu-fonte': 'var(--fonte-lora)',
      '--ftr-menu-claro': '#112233',
      '--ftr-menu-escuro': '#ffeedd',
    })
  })
  it('ignora fontes desconhecidas e cores mal escritas', () => {
    expect(varsLetraRodape({ baseFonte: 'comic', baseCorClaro: 'vermelho', redesCorEscuro: 'url(x)' })).toEqual({})
  })
})
