Sistema visual da Escritório Exemplo, Sociedade de Advogados: Lisboa e no Porto, parcerias internacionais, mais de 20 anos de prática. A postura é minimalismo editorial institucional: autoridade discreta, rigor, espaço em branco generoso, grelha disciplinada. Nada de tendências efémeras.

## Conteúdo e tom

- Tom autoritário, medido, discreto e rigoroso. Frases curtas, voz ativa, presente.
- Escrever em português europeu (PT-PT) e, na versão EN, em inglês britânico. Tratar o cliente por "você" implícito ou pela forma impessoal ("Marque a sua consulta").
- Maiúscula só na primeira palavra de títulos e botões: "Marcar consulta", "Conhecer a equipa".
- Rótulos, categorias, áreas de prática e jurisdições em maiúsculas com espaçamento aberto (`label-md`, `label-sm`): "01 / ÁREAS DE PRÁTICA", "LISBOA".
- Sem emojis. Sem pontos de exclamação. Sem números de enchimento: os números da Trust Bar são os reais (20 anos, 2 escritórios, 3 parcerias internacionais, 4 línguas de trabalho).
- Proposta de valor de referência: "20 anos de experiência. Vocacionados para defender, com rigor e lealdade, os interesses dos nossos clientes."

## Cor

- Fundo da página `surface`; cards e campos em `surface-raised`; repouso e citações em `sand`.
- Títulos em `ink`; corpo e metadados pequenos em `ink-body`. `ink-muted` apenas a 24px+ ou em texto não essencial (falha 4,5:1 em tamanho pequeno).
- `navy` é a âncora estrutural: botão primário, navegação ativa, foco. Hover em `navy-hover`.
- Faixas escuras, rodapé e Trust Bar em `surface-dark` ou `navy-deep`, com texto `ink-on-dark` e acentos `bronze-light`.
- O bronze é raro e só marca: filetes, marcos, pips, regra de topo de card em hover, aspas de citação. `bronze` nunca serve de texto pequeno (3,8:1); kickers sobre fundos claros usam `bronze-deep`; sobre fundos escuros, `bronze-light`.
- Sem dourados saturados, sem gradientes, sem segundo acento.
- Estados: `success` para confirmação de agendamento, `warning` só em ícones e traços, `error` para validação. Cada estado leva sempre uma palavra ou ícone; a cor nunca vem sozinha.

## Tipografia

- Títulos em Source Serif 4 (`serif`): `display-hero` no H1 do hero, `headline-lg` nos H2 de secção, `headline-md` em subsecções, `headline-sm` em títulos de card. Abaixo de 768px, trocar para `display-hero-mobile` e `headline-lg-mobile`.
- Corpo e interface em Work Sans (`sans`): `body-md` por omissão, `body-lg` no lead, `body-sm` em metadados, `button` nos botões.
- Cada H2 leva um kicker em `label-md`, maiúsculas, `bronze-deep`, com numeral: "02 / A EQUIPA".
- Prosa jurídica limitada a `measure` (65 a 75 caracteres por linha).
- As duas famílias carregam do Google Fonts: Source Serif 4 (400, 500, 600) e Work Sans (400, 500, 600).

## Espaço e grelha

- Desktop (≥ `bp-desktop`): 12 colunas, gutter `gutter-desktop`, margem `margin-desktop`, contentor até `container-max`.
- Tablet (`bp-tablet` a 1199px): 8 colunas, gutter `gutter`, margem 2rem. Listas de áreas passam a duas colunas.
- Mobile (< 768px): 4 colunas, gutter `space-md`, margem `margin`. Tabelas passam a cards empilhados com divisão no topo.
- Secções separadas por `space-2xl` ou `space-3xl`. O espaço vazio é intencional: transmite deliberação, nunca congestão.

## Profundidade, formas e estados

- Camada 0: `surface` ou `surface-raised`. Camada 1: card `surface-raised` com hairline 1px `line`. Camada 2: menus e modais com `shadow-overlay`, a única sombra do sistema.
- Divisores de 1px em `line`, ou `bronze-rule` sobre fundos escuros, substituem sombras.
- Raio base `radius` (4px) em botões, campos e chips; painéis e modais até `radius-lg`. Nunca formas pílula: `radius-full` fica para pontos circulares.
- Foco visível em todos os elementos navegáveis por teclado: anel sólido de 2px em `navy`, sem offset (13,7:1 em branco); sobre fundos escuros, `bronze-light`.
- Movimento mínimo: transições de 160ms em cor e na seta do link de texto (avança 4px). Respeitar `prefers-reduced-motion`; o vídeo do hero tem botão de pausa visível e cai para a fotografia com poupança de dados ou movimento reduzido.

## Imagem e logótipo

- Logótipo: `assets/Logos/wsb-legal-logo-black.png` sobre fundos claros, `wsb-legal-logo-white.png` sobre `navy`, `navy-deep` e `surface-dark`. Regras em `assets/Logos/README.md`.
- Fotografia de advogados: enquadramento editorial, dessaturada, luz quente, proporção 4:5 fixa.
- Mapa institucional da presença internacional: linhas finas, pontos em `bronze` sobre `surface-dark`; hubs Lisboa e Porto, Macau.

## Iconografia

- As fontes da marca não incluem um conjunto de ícones. Usar ícones de traço fino (1,5px), monocromáticos em `navy` ou `ink-body`, sem preenchimentos nem cores. Setas tipográficas (→) nos links de texto.
- Sem emojis e sem ilustrações decorativas.

## Componentes

- `Button`: primário `navy`, secundário com contorno, texto com seta.
- `Card`: áreas de prática, advogados, artigos, com regra de topo em bronze no hover.
- `Input`: rótulo permanente em `label-sm`, borda `outline`, foco `navy`.
- `Chip`: hubs e jurisdições tom-sobre-tom.
- `Divider`: numeral de secção e pip central.

## Acessibilidade

- Alvo WCAG 2.1/2.2 AA: 4,5:1 para texto normal, 3:1 para texto a 24px+, botões, limites de campos e foco.
- Pares conhecidos que falham e o seu uso permitido: `bronze` (só traços e texto 24px+), `ink-muted` (só 24px+), `warning` (só ícones), `line` (só separação, nunca limite de controlo).
