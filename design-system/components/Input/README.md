# Input

Campo de texto com rótulo permanente acima, para o agendamento online e contactos.

- Rótulo (`wsb-field__label`): `label-sm` em maiúsculas, `ink`, sempre visível acima do campo. Nunca usar o placeholder como rótulo.
- Campo (`wsb-input`): fundo `surface-raised`, borda 1px `outline`, raio `radius`, padding vertical 12px e lateral `space-md`, texto `body-md` em `ink`.
- Foco: borda e outline de 1px em `navy`, sem offset.
- Erro: `aria-invalid="true"` muda a borda para `error`; a mensagem (`wsb-field__error`) começa por "Erro:" para não depender da cor.
- Ajuda (`wsb-field__hint`): `body-sm` em `ink-body`.

O consumidor fornece rótulo, `name`, validação e mensagens. Em mobile, o campo ocupa a largura total.

O DESIGN.md indica borda `line` (#E2E5EB). Esse valor tem 1,3:1 em branco e falha o critério de 3:1 para limites de controlos exigido pela especificação; por isso o campo usa `outline`. `line` continua nos cards e divisores.
