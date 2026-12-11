/**
 * O espaço «Description» das coleções aparece na lista e também na ficha de
 * cada registo. Só a lista recebe as preferências da lista (listPreferences).
 */
export const naLista = (props: object): boolean => 'listPreferences' in props
