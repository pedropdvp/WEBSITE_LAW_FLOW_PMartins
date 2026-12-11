# Ligar um novo escritório ao CRM e ao ERP (LawFlow)

Guia do plano CRM/ERP, fase 6. Para quem monta o website de um novo cliente a partir desta base e lhe quer dar o CRM
e/ou o ERP do LawFlow (LexVision). Quem faz cada passo é o **Administrador da Plataforma** (operador do LexVision e
da Pharus), nunca o escritório.

**Ponto de partida.** A base vem com tudo desligado: plano Básico, sem escritório ligado e sem variáveis `LAWFLOW_*`.
Assim, o back-office não mostra «Entrar com LawFlow» nem os menus CRM e ERP, e os formulários de Contactos e de
Pré-agendamento seguem por email, como num site sem CRM. Um escritório novo no LexVision também nasce sem CRM nem ERP
(V079). Um website que não contrata o CRM nem o ERP fica assim e não precisa deste guia.

O estado de cada peça vê-se no back-office, em **Plataforma > Plano e funcionalidades > CRM e ERP (LawFlow) >
Estado da ligação**. Só diz «Pronto» ou o que falta, nunca os valores.

## Antes de começar

- O website do cliente já existe (passos 1 a 4 de «Criar um novo cliente» no `CLAUDE.md`) e corre em local.
- O LexVision corre em local (`Correr-LexVision.bat`): API em http://localhost:8080, LawFlow em http://localhost:5173 e
  emails no Mailpit, em http://localhost:8025.
- Em produção (fase 7), os passos são os mesmos, com o Cognito em vez do fornecedor de identidade local, endereços
  `https` e as variáveis na Vercel.
- Os dados de teste são sempre fictícios.

## 1. Criar o escritório no LexVision

O escritório, a primeira delegação e o primeiro Sócio (que também é Administrador de Sistema) criam-se com o script
`infra/database/provision-first-firm.sql` do repositório LexVision. Em local, a pessoa é uma conta de desenvolvimento
(`LOCAL_DEV`). Na pasta do LexVision:

```bash
docker exec -i lexvision-postgres psql -U lexvision -d lexvision -v ON_ERROR_STOP=1 \
  --set=firm_code=FIRM-002 --set=firm_name='Exemplo & Associados' \
  --set=office_code=LIS --set=office_name=Lisboa \
  --set=identity_provider=LOCAL_DEV --set=user_sub=local-exemplo \
  --set=user_email=socia@exemplo.test --set=user_name='Marta Exemplo' \
  -f - < infra/database/provision-first-firm.sql
```

No fim, o script mostra o identificador do escritório («Tenant id»). O código do escritório tem de ser novo; se já
existir, o script para e não grava nada. Em produção, corre na tarefa `db-bootstrap` sem `identity_provider`, porque a
pessoa já existe no Cognito (`docs/operations/DEPLOYMENT.md` do LexVision).

## 2. Escolher o plano no LawFlow

No LawFlow, como Administrador da Plataforma, ir a **Administração > Escritórios (Plataforma)**:

1. Na coluna «Plano» do escritório novo, abrir **Plano e funcionalidades**. Escolher o CRM e/ou o ERP (Essencial ou
   Completo), ajustar as funcionalidades e gravar. Para receber os pedidos do site, o CRM tem de incluir
   **Potenciais Clientes** e **Site → CRM** (estão no CRM Completo).
2. Em **Visualizar**, copiar o identificador do escritório com «Copiar».
3. Na coluna «Website», abrir **Credenciais** e criar uma chave com o nome do website. A chave (`lvw_…`) aparece
   **uma só vez**: guarde-a logo no passo 4. Se se perder, revoga-se e cria-se outra.

## 3. Registar o website no login único

O back-office entra no LawFlow com o mesmo login, por isso o fornecedor de identidade tem de conhecer o endereço do
website.

- **Em local:** no LexVision, em `services/api/src/main/resources/application-local.yml`, acrescentar ao cliente
  `website-backoffice` o endereço de retorno da porta do novo website (por exemplo
  `http://localhost:3300/auth/callback/lawflow`) e o de saída (`http://localhost:3300/admin/login?saiu=1`). Depois,
  reiniciar a API. A base usa a porta 3200, que já lá está.
- **Em produção:** criar um cliente de aplicação no Cognito com esses endereços (fase 7).

## 4. Configurar o website

No `.env.local` do website (em produção, nas variáveis da Vercel, com a chave como variável sensível):

| Variável | Em local |
| --- | --- |
| `LAWFLOW_AUTHORITY` | `http://localhost:8080/oidc` |
| `LAWFLOW_CLIENT_ID` | `website-backoffice` |
| `LAWFLOW_API_URL` | `http://localhost:8080` |
| `LAWFLOW_WEB_URL` | `http://localhost:5173` |
| `LAWFLOW_INTAKE_KEY` | a chave do passo 2 |

Reiniciar o website. Depois, no back-office, como Administrador, ir a **Plataforma > Plano e funcionalidades > CRM e
ERP (LawFlow)**, colar o identificador do escritório e gravar.

## 5. Verificar

1. **Estado da ligação**, no mesmo separador: as quatro linhas dizem «Pronto».
2. Em `/admin/login`, «Entrar com LawFlow» com a conta do primeiro Sócio (o código chega ao Mailpit). O menu lateral
   mostra os grupos CRM e ERP com as funcionalidades do plano, e cada entrada abre o LawFlow na página certa, sem novo
   login.
3. No site, enviar um pedido em **Contactos**. No LawFlow, o pedido aparece em **Potenciais Clientes** desse escritório
   (e só nele), com o cartão «Pedido recebido pelo website». Quem pode gerir Potenciais Clientes recebe a notificação.

## Desligar ou mudar

- **Retirar o CRM/ERP de um escritório:** no LawFlow, desligar as funcionalidades (os dados mantêm-se, e voltar a
  ligar mostra tudo como estava). Para o website deixar de enviar pedidos, revogar a chave em Credenciais.
- **Website que muda de mãos:** revogar a chave e criar outra.
- **Ligar o website a outro escritório:** mudar o identificador em Plataforma. As sessões de quem não for membro do
  novo escritório terminam no minuto seguinte.
