import * as migration_20261214_082745_inicial from './20261214_082745_inicial';

export const migrations = [
  {
    up: migration_20261214_082745_inicial.up,
    down: migration_20261214_082745_inicial.down,
    name: '20261214_082745_inicial'
  },
];
