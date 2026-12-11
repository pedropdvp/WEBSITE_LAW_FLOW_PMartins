# Button

Ação principal, secundária e de texto, em retângulo de 4px, sem sombra e sem forma pílula.

- **Primário** (`wsb-btn wsb-btn--primary`): fundo `navy`, texto `on-navy`, estilo `button` (Work Sans 14px 500). Hover em `navy-hover`. Um por vista, para a ação que justifica a página: "Marcar consulta".
- **Secundário** (`wsb-btn wsb-btn--secondary`): transparente, borda 1px `navy`, texto `navy`. Hover enche com `sand`. Acompanha o primário: "Conhecer a equipa".
- **Texto** (`wsb-link` + `wsb-link__arrow`): texto `navy` sem sublinhado e seta fina que avança 4px em hover. Para "Ver mais", "Ler artigo".

O consumidor fornece o rótulo (verbo no infinitivo, maiúscula só na primeira palavra) e o `type` ou `href`. Altura mínima de 44px; padding lateral `space-lg`; raio `radius`. Foco: anel sólido de 2px em `navy`, sem offset; sobre fundos escuros (`wsb-on-dark`), em `bronze-light`.

Não usar dourado como fundo de botão. Não usar `radius-full`. Não empilhar dois primários.
