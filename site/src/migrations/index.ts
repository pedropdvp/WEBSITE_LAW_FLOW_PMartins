import * as migration_20261214_082745_inicial from './20261214_082745_inicial';
import * as migration_20261215_220416_fundo_faixa_e_letra_rodape from './20261215_220416_fundo_faixa_e_letra_rodape';
import * as migration_20261216_060201_fundo_das_paginas from './20261216_060201_fundo_das_paginas';

export const migrations = [
  {
    up: migration_20261214_082745_inicial.up,
    down: migration_20261214_082745_inicial.down,
    name: '20261214_082745_inicial',
  },
  {
    up: migration_20261215_220416_fundo_faixa_e_letra_rodape.up,
    down: migration_20261215_220416_fundo_faixa_e_letra_rodape.down,
    name: '20261215_220416_fundo_faixa_e_letra_rodape',
  },
  {
    up: migration_20261216_060201_fundo_das_paginas.up,
    down: migration_20261216_060201_fundo_das_paginas.down,
    name: '20261216_060201_fundo_das_paginas'
  },
];
