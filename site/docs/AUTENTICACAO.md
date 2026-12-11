# Autenticação e permissões do back-office

Decisão (30-10-2026): os colaboradores do escritório usam **contas Gmail**, por isso o login principal é **Entrar com Google**. O login Microsoft 365 (Microsoft Entra ID), decidido a 24-10-2026, continua no código e só aparece se for configurado. Por agora entram apenas colaboradores do escritório; o desenho fica preparado para clientes, parceiros e outros utilizadores externos no futuro.

## Entrar com LawFlow (login único com o CRM/ERP)

Plano CRM/ERP, fase 3 (2026-11-13). Quem trabalha no LawFlow (o CRM/ERP do LexVision) entra uma só vez e usa o
back-office e o LawFlow sem segundo login.

- **Fornecedor de identidade:** em desenvolvimento, o fornecedor local da API do LexVision
  (`http://localhost:8080/oidc`): escolhe-se a conta de desenvolvimento e escreve-se o código de 6 algarismos que chega
  ao Mailpit (`http://localhost:8025`). Em produção, o AWS Cognito, com MFA. O fluxo é o mesmo: OpenID Connect,
  authorization code + PKCE, cliente público sem segredo.
- **Configuração (`.env.local`):** `LAWFLOW_AUTHORITY`, `LAWFLOW_CLIENT_ID` (`website-backoffice`), `LAWFLOW_API_URL`
  e `LAWFLOW_WEB_URL` (o LawFlow, que os menus CRM e ERP abrem). O escritório do LexVision a que este site pertence
  escolhe-o o Administrador em **Plataforma > Plano e funcionalidades > Escritório no LawFlow** (o identificador aparece
  no LawFlow, em Escritórios (Plataforma) > Visualizar > Copiar). Sem as quatro variáveis e o escritório, o botão não
  aparece e as sessões LawFlow são recusadas.
- **A conta liga-se só pelo `sub` do LawFlow** (campo «ID da conta LawFlow»), nunca pelo email: se já existir uma conta com
  o mesmo email (por exemplo do login Google), o login é recusado e o sócio revê o acesso.
- **Primeiro login:** a conta é criada, interna, com acesso ao back-office e o perfil do LexVision. As funcionalidades
  do site continuam a ser atribuídas pelo Administrador, em Acessos.
- **Perfil:** vem sempre do LexVision (`GET /api/v1/me` no escritório configurado), no login e de 60 em 60 segundos:
  Sócio → Sócio; Advogado e Estagiário → Advogado; Paralegal, Assistente, Financeiro, Compliance e Administrador de
  Sistema → Assistente; Administrador da Plataforma → Administrador (Pharus). Com vários perfis, vale o mais alto. Quem
  só é cliente do Portal não entra.
- **Sair em todo o lado:** «Sair» no back-office termina todas as sessões da pessoa, também no LawFlow, e a sessão no
  fornecedor de identidade; «Sair» no LawFlow faz o mesmo, e o back-office deixa de aceitar a sessão no minuto seguinte.
  Uma pessoa retirada do escritório no LexVision perde o acesso da mesma forma. Sem resposta do LexVision, o acesso é
  recusado (falha fechada).
- **Menus CRM e ERP (fase 4, 2026-11-18):** numa sessão LawFlow, o menu lateral e o Painel mostram os grupos CRM e ERP
  com as funcionalidades que a pessoa **pode abrir** no escritório ligado (`GET /api/v1/me/entitlements`, só os códigos
  com `canOpen`, lidos na mesma verificação de 60 em 60 segundos). Cada entrada abre o LawFlow num novo separador em
  `<LAWFLOW_WEB_URL>/abrir/<código>?escritorio=<id>`, sem novo login (a sessão do fornecedor de identidade responde).
  Uma funcionalidade retirada sai do menu no minuto seguinte e a API recusa-a mesmo com o endereço direto. Quem entrou
  com Google ou Microsoft vê só uma nota a explicar que o CRM e o ERP precisam do «Entrar com LawFlow». O site recebe
  só códigos de funcionalidades e não guarda nada.
- **Site → CRM (fase 5, 2026-11-18):** com `LAWFLOW_INTAKE_KEY` (a chave deste website, criada pelo Administrador da
  Plataforma no LawFlow e guardada só no servidor), os formulários de Contactos e de Pré-agendamento criam Potenciais
  Clientes no escritório da chave — nada no pedido escolhe outro. A mesma chave de pedido num segundo envio não duplica.
  Com o pedido no LawFlow, o email do contacto passa a aviso sem conteúdo e o pré-agendamento fica no back-office sem o
  tema, a contraparte nem o NIF; se o LawFlow não responder, tudo segue como antes e o registo de auditoria diz que o
  pedido não chegou. O texto do consentimento vem de `lib/consentimento.ts`, o mesmo que o formulário mostra.
- **Tokens:** nunca chegam ao navegador em claro; ficam no cookie HttpOnly `wsb_lawflow`, cifrado (JWE) com uma chave
  própria derivada do `PAYLOAD_SECRET`.

## Login com Google (contas Gmail)

Percurso: `/admin` → **Entrar com Google** → `/auth/google` (state, nonce e PKCE num cookie assinado de 10 minutos) → Google → `/auth/callback/google`, que valida o token por inteiro (assinatura com as chaves públicas da Google, emissor, audiência, validade, `nonce` e **email verificado**) → sessão `lfp_session`, como no Microsoft.

Regras (`src/auth/link.ts`, `resolveGoogleIdentity`):

- Ninguém é criado automaticamente: só entra quem o sócio registou em Administração > Utilizadores, **com o mesmo email Gmail**.
- No primeiro login, a conta fica ligada ao identificador permanente da conta Google (`googleSub`); daí em diante é esse identificador que conta, mesmo que a pessoa mude o email na Google.
- Uma conta já ligada a outra conta Google nunca é religada sozinha (mensagem "já associado a outra conta"): o sócio revê o acesso.
- A conta e a organização dela têm de estar ativas e com login permitido.
- A verificação em dois passos é a da conta Google de cada pessoa: recomenda-se ligá-la em myaccount.google.com > Segurança.

### Criar o cliente OAuth na Google Cloud (uma vez, gratuito)

1. Em https://console.cloud.google.com crie um projeto (por exemplo "Escritório Exemplo back-office").
2. **APIs e serviços > Ecrã de consentimento OAuth** (Google Auth Platform): tipo **Externo**; nome da aplicação "Escritório Exemplo back-office"; email de apoio e de contacto do programador. Âmbitos: só `openid`, `email` e `profile` (não precisam de verificação da Google). Em **Público-alvo**, carregue em **Publicar aplicação** (estado "Em produção"), senão só entram os "utilizadores de teste".
3. **Clientes > Criar cliente**: tipo **Aplicação Web**; nome "Escritório Exemplo"; **URIs de redirecionamento autorizados**:
   - `https://website-wsb-legal.vercel.app/auth/callback/google` (pré-visualização no Vercel)
   - o endereço definitivo, quando existir (por exemplo `https://escritorio-exemplo.pt/auth/callback/google`)
   - `http://localhost:3300/auth/callback/google` (este computador)
4. Copie o **ID do cliente** e o **segredo do cliente** para as variáveis `GOOGLE_CLIENT_ID` e `GOOGLE_CLIENT_SECRET` (Vercel > Settings > Environment Variables, e `.env.local` neste computador). Nunca os coloque no código nem no Git.
5. Volte a publicar o site: o botão **Entrar com Google** aparece no ecrã de login.

## Como funciona

| Camada | Responsabilidade |
| --- | --- |
| Next.js | Site público, back-office (`/admin`) e rotas de login (`/auth/*`) |
| Microsoft Entra ID | Valida a conta e aplica as políticas do escritório (MFA, acesso condicional, dispositivos) |
| Payload CMS + PostgreSQL | Perfis internos, conteúdos, documentos, permissões e regras de negócio |

Percurso de um login:

1. O colaborador abre `/admin` e escolhe **Entrar com Microsoft**.
2. `/auth/microsoft` gera `state`, `nonce` e PKCE, guarda-os num cookie assinado de 10 minutos e envia o utilizador para a Microsoft.
3. O Entra valida a conta e aplica o MFA e as políticas configuradas.
4. `/auth/callback/microsoft` troca o código pelo token de identidade e valida-o por inteiro: assinatura (chaves públicas do Entra), emissor, audiência, validade, `nonce` e inquilino (tenant).
5. A identidade é associada ao perfil interno (ver "Contas duplicadas").
6. Abre-se a sessão: cookie `lfp_session`, HttpOnly, SameSite=Lax, Secure em produção, válido por 8 horas.
7. Em cada pedido, a estratégia do Payload lê o cookie, carrega o utilizador e aplica as permissões **no servidor**.

Código: `src/auth/` (login e sessão), `src/access/` (permissões), `src/collections/Users.ts`, `src/collections/Organizacoes.ts`.

## Pontos de cuidado

| Tema | Como fica |
| --- | --- |
| **Acesso empresarial** | Só colaboradores (`tipo: interno`). Ninguém é criado automaticamente: o sócio regista cada pessoa em Administração > Utilizadores. Utilizadores `externo` (futuro) não entram no painel editorial. |
| **Domínios permitidos** | A aplicação é de inquilino único: contas de outras organizações não recebem token. Além disso, o inquilino tem de constar de Administração > Organizações, e o domínio do email tem de estar na lista de domínios dessa organização ou o endereço exato na lista de **Convidados autorizados**. |
| **Convidados externos** | Pessoas de fora do escritório (por exemplo, a agência, com conta Gmail) entram como **convidados do Microsoft 365 do escritório**. Têm de cumprir as três condições: convite feito pelo administrador no Entra, email na lista de convidados da organização e conta registada pelo sócio em Utilizadores. Um email convidado não autoriza o resto do domínio (outro Gmail continua recusado). |
| **Permissões** | Matriz do plano, aplicada pelo Payload em cada operação (API REST, GraphQL, Local API e painel). Esconder botões não chega; o servidor recusa. Verificado por `pnpm verificar`. |
| **Segurança** | O MFA é exigido pelo Entra (acesso condicional, ver abaixo). As sessões expiram em 8 h. Desativar uma conta ou "Terminar todas as sessões" corta o acesso no pedido seguinte. Os cookies são HttpOnly. Pedidos com cookies só são aceites a partir do próprio domínio (CSRF). O login local está proibido em produção: o servidor recusa arrancar. |
| **Contas duplicadas** | A chave é o par imutável `oid` + `tid` do Entra. O email serve apenas para a **primeira** associação de uma conta registada pelo sócio. Uma conta já associada nunca é reassociada sozinha a outra identidade Microsoft (por exemplo, uma conta apagada e recriada com o mesmo email): o login é recusado e fica na auditoria. O sócio resolve o caso manualmente. |
| **Auditoria** | Logins aceites e recusados (com o motivo), logouts, associações de conta, sessões terminadas e todas as alterações de conteúdo ficam em Administração > Registos de auditoria. Só o sócio lê. Ninguém edita nem apaga registos. |
| **Custos e manutenção** | Ver o fim deste documento. |

### Matriz de permissões (secção "Área reservada" do plano)

| Operação | Sócio | Advogado | Assistente |
| --- | --- | --- | --- |
| Marca, tema, menu, idiomas, página Início, escritórios, redirecionamentos | Sim | Não | Não |
| Utilizadores e organizações | Sim | Só lê os colegas | Só lê os colegas |
| Páginas e áreas de prática | Publica | Rascunho (propõe) | Rascunho (aprovação) |
| Artigos | Publica | Rascunho, só os seus | Rascunho |
| Perfil público próprio | Publica | Rascunho | Não tem |
| Perfis de outros advogados | Publica | Não | Rascunho (aprovação) |
| Biblioteca de media | Sim (e elimina) | Carrega e edita | Carrega e edita |
| Documentos privados | Todos | Os seus e os partilhados | Os seus e os partilhados |
| Repor versões anteriores | Sim | Não | Não |
| Registos de auditoria | Lê | Não | Não |

"Rascunho" significa que a alteração fica guardada mas o site continua a mostrar a versão publicada até o sócio aprovar.

## Registo da aplicação no Microsoft Entra (administrador Microsoft 365)

Feito uma vez por ambiente (desenvolvimento, pré-produção, produção), no portal [entra.microsoft.com](https://entra.microsoft.com):

1. **Identidade > Aplicações > Registos de aplicações > Novo registo**
   - Nome: `Escritório Exemplo — Back-office (produção)`
   - Tipos de conta suportados: **Contas apenas neste diretório organizacional (inquilino único)**
   - URI de redirecionamento: plataforma **Web**, `https://escritorio-exemplo.pt/auth/callback/microsoft` (em desenvolvimento: `http://localhost:3300/auth/callback/microsoft`)
2. Na página da aplicação, copiar **ID da aplicação (cliente)** → `ENTRA_CLIENT_ID` e **ID do diretório (inquilino)** → `ENTRA_TENANT_ID`.
3. **Certificados e segredos > Novo segredo do cliente**, validade de 12 meses. Copiar o valor → `ENTRA_CLIENT_SECRET`. Marcar no calendário a renovação antes de expirar.
4. **Configuração de token > Adicionar afirmação opcional > ID > `email`**.
5. **Aplicações empresariais > Escritório Exemplo — Back-office > Propriedades > Atribuição necessária: Sim**. Depois, em **Utilizadores e grupos**, adicionar apenas quem precisa de acesso (de preferência um grupo "Back-office site"). Assim, nem todos os colaboradores do inquilino podem tentar entrar.
6. **Proteção > Acesso condicional > Nova política**: aplicação "Escritório Exemplo — Back-office", conceder acesso **exigindo autenticação multifator**. É aqui que o MFA fica obrigatório.

No servidor, preencher no `.env.local` (ou nas variáveis do alojamento): `ENTRA_TENANT_ID`, `ENTRA_CLIENT_ID`, `ENTRA_CLIENT_SECRET`, `AUTH_ALLOWED_EMAIL_DOMAINS` (por exemplo `escritorio-exemplo.pt`, a confirmar) e `SEED_SOCIO_EMAIL` / `SEED_SOCIO_NOME` do primeiro sócio. Depois, correr `pnpm seed`: liga o login na organização do escritório e cria o primeiro sócio.

## Convidar uma conta externa (por exemplo, Gmail)

Usado hoje para a Pharus AI Agency (`pedropdvp@gmail.com`).

1. **Administrador Microsoft 365** — em [entra.microsoft.com](https://entra.microsoft.com): **Identidade > Utilizadores > Novo utilizador > Convidar utilizador externo**, com o email da pessoa. A pessoa aceita o convite no email que recebe. Para entrar, usa a própria conta Google ou um código de uso único enviado por email; não precisa de palavra-passe nova.
2. **Administrador** — em **Aplicações empresariais > Escritório Exemplo — Back-office > Utilizadores e grupos**, adicionar o convidado (ou o grupo "Back-office site").
3. **Administrador** — a política de acesso condicional que exige MFA tem de incluir **convidados e utilizadores externos**. O convidado regista o MFA no inquilino do escritório no primeiro login.
4. **Sócio** — no back-office, em **Administração > Organizações > Escritório Exemplo > Convidados autorizados**, acrescentar o email. Em alternativa: `AUTH_ALLOWED_GUEST_EMAILS` no `.env.local` e `pnpm seed`, que acrescenta sem remover.
5. **Sócio** — em **Administração > Utilizadores**, registar a pessoa com o mesmo email e o perfil adequado.

No primeiro login, a identidade de convidado (o `oid` no inquilino do escritório) fica associada à conta. Para retirar o acesso, basta uma de três ações: desativar a conta no back-office (efeito imediato), remover o email dos convidados ou remover o convidado no Entra.

Em desenvolvimento, sem o Entra configurado, a mesma conta pode entrar com email e palavra-passe. Esse login local está proibido em produção.

## Preparado para utilizadores externos (fase futura)

Nada disto está ativo hoje; fica registado para não refazer o desenho:

- **Clientes e parceiros com conta Microsoft própria**: passa-se a autoridade de `ENTRA_TENANT_ID` para `organizations` em `src/auth/entra.ts`. Cada organização autorizada ganha uma entrada em Organizações (inquilino, domínios, `permitirLogin`). A validação do emissor e do inquilino já está feita por token, por isso funciona sem alterações.
- **Clientes sem Microsoft 365**: Microsoft Entra External ID (contas de consumidor, email com código, Google) como segundo fornecedor, com a mesma associação `oid` + `tid` e utilizadores `tipo: externo`.
- **Portal de clientes**: a coleção Documentos já aplica a regra "vê os seus e os partilhados consigo", também no download do ficheiro. Os utilizadores externos herdam essa regra e nunca veem o painel editorial.
- **Login Google** para os colaboradores: não é necessário, porque o escritório usa Microsoft 365. Se for preciso aceitar os dois fornecedores, junta-se uma rota `/auth/google` com a mesma associação de contas. Isso acrescenta configuração, associação de contas e gestão de acessos.

## Custos e manutenção (a decidir com o alojamento)

- **Microsoft Entra ID**: incluído no Microsoft 365. O acesso condicional exige Entra ID P1 (incluído no Microsoft 365 Business Premium e no E3/E5). Confirmar a licença atual do escritório.
- **Base de dados**: PostgreSQL gerido na UE (Frankfurt), com cópias de segurança diárias e retenção de 30 dias.
- **Alojamento**: Vercel ou Cloudflare, região UE. Decisão em aberto.
- **Manutenção**: renovar o segredo do cliente Entra a cada 12 meses; atualizar o Payload e o Next.js mensalmente; rever a auditoria e a lista de utilizadores trimestralmente.
