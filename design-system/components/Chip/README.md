# Chip

Etiqueta retangular compacta para hubs internacionais, escritórios, jurisdições e tipologias de artigo.

- Base (`wsb-chip`): tom-sobre-tom, fundo `navy-tint` (navy a 6%), texto `navy`, `label-sm` em maiúsculas, raio `radius`, padding `space-xs` por `space-sm`.
- Variante (`wsb-chip--bronze`): fundo `sand`, texto `bronze-deep`, para tipologias editoriais (Opinião, Alertas Legislativos, Media).

O consumidor fornece o texto, curto (uma a três palavras). O chip não é interativo; para filtros, envolver num `button` com `aria-pressed`.

Nunca usar `radius-full`. Nunca usar `bronze` como cor de texto do chip.
