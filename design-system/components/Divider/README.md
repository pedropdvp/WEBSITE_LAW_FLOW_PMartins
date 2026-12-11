# Divider

Filete de 1px que abre uma secção, com numeral à esquerda ou pip central em bronze.

- Numeral (`wsb-divider__label`): `label-md` em maiúsculas, `bronze-deep` sobre fundos claros, formato "01 / ÁREAS DE PRÁTICA".
- Filete (`wsb-divider__rule`): 1px `line`. Sobre fundos escuros (`wsb-on-dark`), filete `bronze-rule` e numeral `bronze-light`.
- Pip central (`wsb-divider--center` + `wsb-divider__pip`): ponto de 6px em `bronze`, entre dois filetes. Para pausas dentro de textos longos.

O consumidor fornece o numeral e o nome da secção. Os numerais seguem a ordem real das secções na página.
