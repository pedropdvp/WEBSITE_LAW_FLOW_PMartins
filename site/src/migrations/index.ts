import * as migration_20261214_082745_inicial from './20261214_082745_inicial';
import * as migration_20261215_220416_fundo_faixa_e_letra_rodape from './20261215_220416_fundo_faixa_e_letra_rodape';
import * as migration_20261216_060201_fundo_das_paginas from './20261216_060201_fundo_das_paginas';
import * as migration_20261216_082953_fundo_mapa_404_cores_hero_separador from './20261216_082953_fundo_mapa_404_cores_hero_separador';
import * as migration_20261216_100928_fundo_barra_e_faixa_do_cabecalho from './20261216_100928_fundo_barra_e_faixa_do_cabecalho';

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
    name: '20261216_060201_fundo_das_paginas',
  },
  {
    up: migration_20261216_082953_fundo_mapa_404_cores_hero_separador.up,
    down: migration_20261216_082953_fundo_mapa_404_cores_hero_separador.down,
    name: '20261216_082953_fundo_mapa_404_cores_hero_separador',
  },
  {
    up: migration_20261216_100928_fundo_barra_e_faixa_do_cabecalho.up,
    down: migration_20261216_100928_fundo_barra_e_faixa_do_cabecalho.down,
    name: '20261216_100928_fundo_barra_e_faixa_do_cabecalho'
  },
];
