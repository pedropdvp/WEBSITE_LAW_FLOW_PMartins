/**
 * O Payload só traz traduções em português do Brasil. Esta adaptação troca o
 * vocabulário mais frequente pelo equivalente de Portugal. As etiquetas dos
 * nossos campos e coleções já estão escritas em PT-PT no código.
 */
import { pt } from '@payloadcms/translations/languages/pt'

const SUBSTITUICOES: [RegExp, string][] = [
  [/\bSalvando\b/g, 'A guardar'],
  [/\bsalvando\b/g, 'a guardar'],
  [/\bSalvar\b/g, 'Guardar'],
  [/\bsalvar\b/g, 'guardar'],
  [/\bSalvo\b/g, 'Guardado'],
  [/\bsalvo\b/g, 'guardado'],
  [/\bSalva\b/g, 'Guardada'],
  [/\bsalva\b/g, 'guardada'],
  [/\bUsuários\b/g, 'Utilizadores'],
  [/\busuários\b/g, 'utilizadores'],
  [/\bUsuário\b/g, 'Utilizador'],
  [/\busuário\b/g, 'utilizador'],
  [/\bSenhas\b/g, 'Palavras-passe'],
  [/\bsenhas\b/g, 'palavras-passe'],
  [/\bSenha\b/g, 'Palavra-passe'],
  [/\bsenha\b/g, 'palavra-passe'],
  [/\bArquivos\b/g, 'Ficheiros'],
  [/\barquivos\b/g, 'ficheiros'],
  [/\bArquivo\b/g, 'Ficheiro'],
  [/\barquivo\b/g, 'ficheiro'],
  [/\bExcluir\b/g, 'Eliminar'],
  [/\bexcluir\b/g, 'eliminar'],
  [/\bExcluído\b/g, 'Eliminado'],
  [/\bexcluído\b/g, 'eliminado'],
  [/\bExcluída\b/g, 'Eliminada'],
  [/\bexcluída\b/g, 'eliminada'],
  [/\bExcluindo\b/g, 'A eliminar'],
  [/\bexcluindo\b/g, 'a eliminar'],
  [/\bDeletar\b/g, 'Eliminar'],
  [/\bdeletar\b/g, 'eliminar'],
  [/\bRegistros\b/g, 'Registos'],
  [/\bregistros\b/g, 'registos'],
  [/\bRegistro\b/g, 'Registo'],
  [/\bregistro\b/g, 'registo'],
  [/\bBaixar\b/g, 'Transferir'],
  [/\bbaixar\b/g, 'transferir'],
  [/\bTela\b/g, 'Ecrã'],
  [/\btela\b/g, 'ecrã'],
  [/\bContato\b/g, 'Contacto'],
  [/\bcontato\b/g, 'contacto'],
  [/\bBuscar\b/g, 'Procurar'],
  [/\bbuscar\b/g, 'procurar'],
  [/\bMídias\b/g, 'Media'],
  [/\bMídia\b/g, 'Media'],
  [/\bmídia\b/g, 'media'],
  [/\bEditando\b/g, 'A editar'],
  [/\beditando\b/g, 'a editar'],
  [/\bCarregando\b/g, 'A carregar'],
  [/\bcarregando\b/g, 'a carregar'],
  // Gerúndio do Brasil → "a + infinitivo" (PT-PT): "Criando" → "A criar".
  ...(
    [
      ['Visualizando', 'visualizar'], ['Movendo', 'mover'], ['Criando', 'criar'], ['Copiando', 'copiar'], ['Recebendo', 'receber'],
      ['Salvando', 'guardar'], ['Saindo', 'sair'], ['Revertendo', 'reverter'], ['Restaurando', 'restaurar'], ['Reindexando', 'reindexar'],
      ['Redefinindo', 'redefinir'], ['Mudando', 'mudar'], ['Mostrando', 'mostrar'], ['Fazendo', 'fazer'], ['Excluindo', 'eliminar'],
      ['Enviando', 'enviar'], ['Despublicando', 'despublicar'], ['Comparando', 'comparar'], ['Atualizando', 'atualizar'],
    ] as const
  ).flatMap(([g, inf]): [RegExp, string][] => [
    [new RegExp(`\\b${g}\\b`, 'g'), `A ${inf}`],
    [new RegExp(`\\b${g.toLowerCase()}\\b`, 'g'), `a ${inf}`],
  ]),
  [/\bdeletar\b/g, 'eliminar'],
  [/\bDeletar\b/g, 'Eliminar'],
  [/\bVocê está prestes a\b/g, 'Está prestes a'],
  [/\bTem certeza\b/g, 'Tem a certeza'],
  [/\bVocê não\b/g, 'Não'],
  [/\bvocê não\b/g, 'não'],
  [/\bestar logado\b/g, 'ter sessão iniciada'],
  [/\blogado\b/g, 'com sessão iniciada'],
  // Artigo e possessivo concordam com "pedido" (masculino): primeiro as expressões.
  [/\bà sua requisição\b/g, 'ao seu pedido'],
  [/\bsua requisição\b/g, 'seu pedido'],
  [/\bessa requisição\b/g, 'esse pedido'],
  [/\brequisições\b/g, 'pedidos'],
  [/\brequisição\b/g, 'pedido'],
  [/\bVocê deve\b/g, 'Tem de'],
  [/\bEsse campo\b/g, 'Este campo'],
  [/\besse campo\b/g, 'este campo'],
  [/\bacessar\b/g, 'aceder a'],
  [/\bAcessar\b/g, 'Aceder a'],
  [/\bControle\b/g, 'Controlo'],
  [/\bcontrole\b/g, 'controlo'],
  [/ônico/g, 'ónico'],
  [/ônica/g, 'ónica'],
]

export function toPortugal(text: string): string {
  return SUBSTITUICOES.reduce((acc, [re, rep]) => acc.replace(re, rep), text)
}

function mapStrings<T>(value: T): T {
  if (typeof value === 'string') return toPortugal(value) as T
  if (Array.isArray(value)) return value.map(mapStrings) as T
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, mapStrings(v)])) as T
  }
  return value
}

const traduzido = mapStrings(pt.translations)

export const ptPT = {
  ...pt,
  translations: {
    ...traduzido,
    general: {
      ...traduzido.general,
      // O original diz "2 selecionado"; o Payload escolhe _one ou _other pela contagem.
      selectedCount_one: '{{count}} {{label}} selecionado',
      selectedCount_other: '{{count}} {{label}} selecionados',
      // Listas vazias e botões de criar, em PT-PT (sem «você» nem «novo(a)»), pedido de 10-11-2026.
      noResultsFound: 'Sem resultados.',
      noResultsDescription: 'Ainda não há registos, ou nenhum corresponde aos filtros indicados acima.',
      noResults: 'Sem resultados em {{label}}. Ainda não há registos, ou nenhum corresponde aos filtros indicados acima.',
      createNewLabel: 'Criar {{label}}',
      creatingNewLabel: 'A criar {{label}}',
      noLabel: '<Sem {{label}}>',
    },
    fields: {
      ...traduzido.fields,
      newLabel: 'Criar {{label}}',
      uploadNewLabel: 'Carregar {{label}}',
    },
    version: {
      ...traduzido.version,
      noRowsFound: 'Sem resultados em {{label}}.',
    },
  },
}
