# Card

Superfície branca com hairline de 1px para áreas de prática, advogados e artigos.

- Fundo `surface-raised` sobre `surface`; borda 1px `line`; raio `radius` (máximo `radius-lg` em cards institucionais grandes); padding `space-lg`.
- Regra de topo: 1px `line` em repouso, 2px `bronze` em hover e foco de teclado. Sem sombra.
- Kicker (`wsb-card__kicker`): `label-md` em maiúsculas, `bronze-deep`, com numeral ("02 / IMIGRAÇÃO").
- Título (`wsb-card__title`): `headline-sm` em `ink`. Corpo (`wsb-card__body`): `body-md` em `ink-body`. Metadados (`wsb-card__meta`): `body-sm` em `ink-body`.
- Advogado: fotografia em `wsb-card__photo`, proporção 4:5 fixa, enquadramento editorial dessaturado e luz quente. Chip de escritório (Lisboa, Porto) e cédula OA.

O consumidor fornece o conteúdo, o `href` do card inteiro e a imagem. O card inteiro é o alvo de clique; não colocar botões dentro.

Não usar borda lateral colorida. Não usar `shadow-overlay` em cards: está reservada a overlays.
