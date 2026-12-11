# Lista de aceitação — back-office e CRM/ERP

Autoria: Pedro Varela Pinto · Pharus AI Agency · criada a 12-11-2026

Serve para dar como aceite cada parte antes de avançar para a seguinte. Cada linha tem uma prova: um teste automático,
um script ou uma verificação no browser. Uma fase só fica aceite com todas as linhas marcadas, em local e em
pré-produção (https://website-std-backoffice.vercel.app).

Complementa o [plano do CRM/ERP](PLANO-CRM-ERP-NO-BACKOFFICE.md), sem o alterar.

## Como verificar

| Prova | Como | Onde |
| --- | --- | --- |
| Testes automáticos | `pnpm test` na pasta `site` | local |
| Permissões contra o servidor | `pnpm verificar` (com `pnpm dev` a correr) | só local: altera dados de teste |
| Percurso no browser | entrar com cada conta de teste (`CREDENCIAIS-back-office.txt`) e seguir a lista | local e pré-produção |

Nota: `pnpm verificar` deixa a plataforma no plano Personalizado, com todas as funcionalidades ligadas e atribuídas às
contas de teste. Desde 12-11-2026, a pré-produção está também no plano Personalizado, com as contas de teste com acesso
a tudo; um cliente novo começa no Básico, sem acesso ao back-office.

## A. Back-office atual (Website Standard)

### A1. Testes e permissões

- [x] `pnpm test`: 165 testes em 21 ficheiros passam (12-11-2026).
- [x] `pnpm verificar`: 32 verificações passam (12-11-2026). Cobrem o Administrador da plataforma, o fluxo de aprovação,
      as definições só do sócio, a escalada de privilégios, a sessão Microsoft e os documentos privados.

### A2. Site público

- [x] Início, Equipa, ficha de advogado, Áreas de prática, Contactos, Mapa do site, sitemap.xml, robots.txt e llms.txt
      abrem (local e pré-produção).
- [x] Endereço inexistente mostra a página 404 personalizada.
- [x] Agendamento: a base passa a trazer a página visível (decisão de 12-11-2026); `/agendamento` abre em local.
      Em pré-produção continua fora do site enquanto o plano for Básico (funcionalidade desligada), como previsto.
- [x] Pré-agendamento (local, 12-11-2026): as 3 perguntas abrem os passos seguintes; sem consentimento RGPD não envia;
      com consentimento, o pedido fica gravado e aparece a mensagem de confirmação. Em pré-produção o formulário abre e
      valida (não se enviou, para não criar registos).
- [x] Rascunho do pré-agendamento guardado no navegador (12-11-2026): ao recarregar, repõe as respostas, o nome, o email e
      o telefone; a descrição, a outra parte e o consentimento nunca se guardam; dura 7 dias; apaga-se ao enviar ou em
      «Apagar dados guardados». Testado no browser em local.
- [ ] Agendamento completo da especificação (data e hora em botões, fuso do visitante, reserva de 10 minutos,
      pagamento, convite de calendário, lembretes): **não existe**; hoje é um pedido de consulta que o escritório confirma
      por telefone ou email. Depende da decisão em aberto sobre o Cal.com e os calendários.
- [x] Com o plano Personalizado, `/agendamento` e `/artigos` abrem em pré-produção (12-11-2026).
- [ ] Desligar Artigos em Plano e funcionalidades e confirmar que a página e as entradas dos menus desaparecem.
- [x] Pesquisa Ctrl/Cmd + K, tolerante a erros («imigracao», «imigraçao», «familia»), com resultados agrupados e Enter
      a abrir o resultado; modo claro/escuro guardado ao recarregar; menu móvel em ecrã inteiro; barra inferior
      Ligar · Marcar consulta · WhatsApp; zoom livre (local e pré-produção, 12-11-2026).
- [x] Formulário de contacto: campos obrigatórios e consentimento RGPD exigidos; envio com consentimento confirmado
      (local, 12-11-2026).
- [ ] Emails em pré-produção pelo Resend (plano gratuito): servidor, remetente `onboarding@resend.dev` e email de
      destino já configurados em Definições > E-mails (12-11-2026). Falta a chave do Resend (palavra-passe SMTP) e
      testar o envio do contacto e do aviso de pré-agendamento.

### A3. Back-office por perfil

- [x] Administrador: as 17 coleções e os 10 globais abrem (local e pré-produção).
- [x] Visitante anónimo em `/admin` vai para o login.
- [x] Sócio, Advogado e Assistente sem acesso atribuído: «Não autorizado» em todo o back-office (pré-produção).
- [x] Menu (lista das páginas) só para o Administrador; os outros voltam ao Painel com aviso (decisão de 08-11-2026).
- [x] Plano e funcionalidades só para o Administrador.
- [x] Organizações, Aprovação de rascunhos e Auditoria fechados ao Advogado e à Assistente.
- [x] Advogado e Assistente abrem as Definições (Tema, Marca, Emails…) só para leitura: sem campos editáveis nem
      «Guardar» ou «Repor as cores iniciais» (corrigido a 12-11-2026); a API recusa a gravação. O Sócio continua a editar.
- [x] Sócio (local, 12-11-2026): edita e publica um advogado e cria e publica um artigo, que aparecem no site; carrega
      uma imagem na Biblioteca de media. Tudo reposto no fim.
- [x] Sócio (local, 12-11-2026): o Tema recusa um botão sem contraste AA (1,05:1) com aviso claro; uma cor válida fica
      gravada e aplicada no site; mudar o texto de uma entrada no quadro «Menu do site» aparece de imediato no topo.
      Tudo reposto no fim.
- [ ] Logotipo: não testado de propósito (regra do logotipo inalterado); testar com o logotipo oficial de cada cliente.
- [x] Administrador (local, 12-11-2026): ao desligar Artigos, `/artigos` dá 404, sai do menu do site e a API recusa ao
      Sócio criar artigos (403); ao voltar a ligar, tudo regressa. Por desenho, os artigos já publicados continuam a ler-se
      pela API, como para qualquer visitante.
- [x] Pré-produção: contas de teste do Sócio, Advogado e Assistente com acesso ao back-office e todas as
      funcionalidades atribuídas (12-11-2026). Com o plano Básico (nada ligado) veem «Não tem acesso» em tudo, como previsto.
- [x] Pré-produção no plano Personalizado (12-11-2026): o Administrador abre as 28 páginas; o Sócio 26 (fora: Menu e
      Plano e funcionalidades, só do Administrador); o Advogado e a Assistente 23 (fora também: Organizações, Aprovação de
      rascunhos e Auditoria, só do Sócio). Tema só para leitura ao Advogado e à Assistente, também em pré-produção.

## B. Integração com o CRM/ERP (LexVision)

Nada desta parte existe ainda. Cada fase acrescenta a sua secção de provas; a fase seguinte só começa com a anterior
aceite.

### Fase 1 — Catálogo e direitos (LexVision) — aceite a 13-11-2026

- [x] Migração a partir da V076 aplica-se numa base vazia e numa base com dados.
      *(Base vazia: Testcontainers em todos os testes. Base com dados: base de desenvolvimento local, V075 → V076, os
      dois escritórios ficaram com as 19 funcionalidades disponíveis.)*
- [x] Cada funcionalidade desligada responde `403 FEATURE_DISABLED` em todos os seus endpoints, mesmo com chamada
      direta à API (teste ao estilo do `EndpointProtectionIntegrationTest`, sem exceções).
      *(`FeatureProtectionIntegrationTest`: cada endpoint tem funcionalidade ou pertence ao núcleo sempre disponível;
      verificado também no browser com `GET /api/v1/deadlines`. Fica de fora só `GET /templates/fields`, que não é de
      nenhum escritório: devolve o catálogo fixo dos campos das minutas.)*
- [x] Um utilizador nunca recebe uma funcionalidade que o escritório não tem (o teto do escritório manda).
      *(`EntitlementsTest` e `FeatureProtectionIntegrationTest`: ligada para a pessoa e desligada no escritório continua
      recusada.)*
- [x] Menus, Ações rápidas, Painel e Guia do LawFlow escondem o que está desligado.
      *(Browser, TENANT-A com Prazos e Notas de Honorários desligados: saem do menu, das Ações rápidas, do Resumo
      financeiro e do Guia, sem pedidos recusados na consola; `menu.test.ts`, `Dashboard.test.tsx`.)*
- [x] Isolamento: os direitos de um escritório nunca afetam outro.
      *(RLS nas três tabelas por escritório; teste: Clientes desligado no TENANT-A, o TENANT-B continua a usar.)*

### Fase 2 — Administração (LexVision) — aceite a 13-11-2026

- [x] Administrador da Plataforma muda o plano de um escritório e «Repor predefinições do plano» funciona.
      *(Browser, TENANT-B: ERP de Completo para Essencial, Guardar e Repor → ficam ligados só o CRM Completo e o ERP
      Essencial; reposto depois. `FeatureAdministrationIntegrationTest`, `PlatformFirmFeatures.test.tsx`.)*
- [x] Administrador de Sistema atribui funcionalidades por utilizador, só dentro do teto do escritório.
      *(Utilizadores → «Funcionalidades»: só aparecem as do plano; Prazos desligado para a Sofia → `GET /deadlines` dá
      403 FEATURE_DISABLED a ela e não aos colegas; fora do teto → 400. Usa a permissão de gerir utilizadores, que têm o
      Sócio e o Administrador de Sistema.)*
- [x] Auditoria regista `TENANT_FEATURES_CHANGED` e `MEMBER_FEATURES_CHANGED` com autor e data.
      *(Confirmado na base de desenvolvimento: pacotes, ligadas e desligadas, autor e hora.)*
- [x] Ninguém atribui direitos a si próprio.
      *(Ninguém altera as próprias funcionalidades — sem botão na própria linha e 403 na API; o Administrador da
      Plataforma não muda o plano de um escritório de que é membro — na TENANT-A a página explica-o e não deixa gravar.)*

### Fase 3 — Login único (ambos) — aceite a 13-11-2026

Em local e sem custos: o fornecedor de identidade local da API do LexVision faz de Cognito (código de acesso por
email, no Mailpit). O Cognito com MFA entra na fase 7, com o mesmo fluxo e sem mudar o código das duas aplicações.

- [x] Um login (Cognito, com MFA) dá acesso ao back-office e ao LawFlow, sem segundo login.
      *(Browser: «Entrar com LawFlow» no back-office, conta da Sofia (Sócia) e código do Mailpit → back-office; depois
      o LawFlow em `localhost:5173` abriu sem pedir código (só duas mensagens no Mailpit, uma por entrada). Testes:
      `LocalIdpIntegrationTest` no LexVision, `lawflow.test.ts` no site.)*
- [x] Contas ligadas pelo `sub` do Cognito, nunca pelo email.
      *(Campo «ID da conta LawFlow» (`lawflowSub`, único): a Sofia ficou com `local-socia`. Um email já existente é
      recusado (`identity_conflict`), nunca ligado.)*
- [x] «Sair» num lado termina a sessão nos dois.
      *(«Sair» no LawFlow → o back-office pede login na verificação seguinte (no máximo 60 s); «Sair» no back-office →
      o LawFlow volta ao ecrã de entrada no pedido seguinte. Ambos gravam `sessions_revoked_at` (V077) e o fornecedor
      volta a pedir a conta e o código.)*
- [x] O perfil no back-office (Sócio, Advogado, Assistente) vem do LexVision.
      *(`GET /api/v1/me` no escritório `LEXVISION_TENANT_ID`, no login e de 60 em 60 s; Sócio → Sócio; Advogado e
      Estagiário → Advogado; Paralegal, Assistente, Financeiro, Compliance e Administrador de Sistema → Assistente;
      Administrador da Plataforma → Administrador; vale o mais alto. A conta é criada no primeiro login com acesso ao
      back-office; as funcionalidades continuam a ser dadas pelo Administrador.)*

### Fase 4 — CRM e ERP no back-office (ambos) — aceite a 18-11-2026

- [x] O website está ligado a um único escritório, definido pelo Administrador da Plataforma.
      *(Plataforma > Plano e funcionalidades > «Escritório no LawFlow», só o Administrador; a variável
      `LEXVISION_TENANT_ID` deixou de existir. Gravado como Administrador: «TENANT-A» recusado (400), o UUID com espaços
      fica limpo, um pedido sem o campo não mexe na ligação. O identificador aparece no LawFlow em Escritórios
      (Plataforma) > Visualizar > Copiar.)*
- [x] Os grupos CRM e ERP mostram só as funcionalidades de `GET /me/entitlements` para aquela pessoa.
      *(Browser: a Sofia (Sócia) vê CRM com 5 entradas e ERP com 14, no menu lateral e no Painel; só entram as que o perfil
      abre (`canOpen`): a Ana Lopes (Assistente) teria 10, sem Conflitos, Processos nem Faturação. Testes:
      `FeatureEntriesTest` e `featureEntries.test.ts` no LexVision, `lawflow.test.ts` no site.)*
- [x] Cada entrada abre o LawFlow na página certa, sem novo login.
      *(«Prazos» abriu num novo separador `localhost:5173/abrir/erp.deadlines?escritorio=…` → `/prazos` do TENANT-A, sem
      ecrã de entrada nem código: o Mailpit ficou com a única mensagem do login no back-office. `OpenFeaturePage.test.tsx`.)*
- [x] Uma funcionalidade retirada desaparece do menu e a API recusa-a, mesmo com o endereço direto.
      *(Prazos desligado para a Sofia pelo Administrador de Sistema: saiu do back-office em menos de um minuto; a ligação
      antiga mostra «Prazos não está disponível», `/prazos` mostra «Sem permissão» sem pedir dados e
      `GET /api/v1/deadlines` dá `403 FEATURE_DISABLED` a ela e 200 ao Pedro. Reposto no fim.)*
- [x] Nenhum dado jurídico passa pela Vercel nem fica guardado no Payload.
      *(O site só pede `GET /me` e `GET /me/entitlements` — perfis e códigos de funcionalidades — e guarda-os só na memória
      do servidor durante um minuto; as ligações levam o código e o identificador do escritório, nunca tokens; o LawFlow
      fala diretamente com a API.)*

### Fase 5 — Site → CRM (ambos) — aceite a 18-11-2026

- [x] Formulário de contacto e pré-agendamento criam um Potencial Cliente no escritório certo e só nesse.
      *(Browser: credencial criada no LawFlow (Escritórios (Plataforma) > Website > Credenciais) e posta no `.env.local`;
      «Joana Ferreira» pelo Contactos e «Rui Matos» pelo Pré-agendamento chegaram ao TENANT-A com origem Website, estado
      Novo e sem responsável, e nada ao TENANT-B. Um `X-Tenant-Id` do TENANT-B no pedido é ignorado: vale a chave.
      `WebsiteIntakeIntegrationTest`.)*
- [x] Reenviar o mesmo formulário não duplica o registo (`Idempotency-Key`).
      *(O formulário cria uma chave por pedido; repetir com a mesma chave → 200 `Idempotent-Replayed: true` e um só
      Potencial Cliente; a mesma chave com outro pedido → 409.)*
- [x] O consentimento RGPD fica registado; nenhum detalhe sensível segue por email.
      *(A ficha mostra «Pedido recebido pelo website» com o texto do consentimento, a hora e a página. O email do contacto
      passou a «[Site] Novo pedido de contacto no LawFlow», sem nome, assunto nem mensagem; o pré-agendamento ficou no
      back-office sem tema, contraparte nem NIF. O registo do site guarda só a referência. Sem resposta do LawFlow, tudo segue
      como antes (`lawflow-intake.test.ts`).)*
- [x] Credencial do website: só cria potenciais clientes, com limite de pedidos.
      *(Só o Administrador da Plataforma cria e revoga; a chave aparece uma vez e fica só como SHA-256; revogada → 401 no
      pedido seguinte; sem a funcionalidade no plano → 403; 20 pedidos em 10 minutos ou 300 por dia → 429 com
      `Retry-After`. A resposta é só uma referência.)*
- [x] A pesquisa de conflitos fica pronta; a decisão continua humana.
      *(Na ficha do Rui Matos, «Pesquisar agora» procurou «Rui Matos (sintético); Carla Matos» — a contraparte indicada no
      website — e a decisão ficou por tomar. Quem gere potenciais clientes recebeu «Chegou um pedido pelo website».)*

### Fase 6 — Modelo para novos clientes (Website Standard) — aceite a 18-11-2026

- [x] A base traz o CRM e o ERP desligados por omissão.
      *(Plano Básico, «Escritório no LawFlow» vazio e sem valor por omissão, `.env.example` com as variáveis `LAWFLOW_*`
      vazias e nada no seed: sem «Entrar com LawFlow», sem menus CRM e ERP, formulários por email — `lawflow-estado.test.ts`.
      Plataforma > CRM e ERP (LawFlow) mostra o «Estado da ligação», só de leitura e sem valores. Do lado do LexVision, um
      escritório novo nasce sem pacotes (V079) e só com o núcleo — `FeatureAdministrationIntegrationTest`.)*
- [x] Seguindo o guia, liga-se um escritório de teste do zero até ao primeiro Potencial Cliente.
      *(Browser, seguindo [LIGAR-NOVO-ESCRITORIO.md](LIGAR-NOVO-ESCRITORIO.md): `provision-first-firm.sql` com
      `LOCAL_DEV` criou «Exemplo & Associados» (FIRM-T6) com a Sócia Marta Exemplo, sem pacotes (Clientes → 403); no LawFlow
      escolheu-se o CRM Completo com Clientes, Potenciais Clientes, Conflitos e Site → CRM e criou-se a chave; com o
      identificador em Plataforma, o «Estado da ligação» ficou com as quatro linhas «Pronto»; Marta entrou com LawFlow
      (código no Mailpit) e viu só o grupo CRM; «Rita Fase Seis» pelo Contactos chegou só à FIRM-T6, com o cartão «Pedido
      recebido pelo website» e a notificação. Depois, a base voltou ao TENANT-A e a chave de teste foi revogada.)*

### Fases 7 e 8

Produção e funcionalidades novas: cada uma recebe a sua secção antes de começar, depois das decisões em aberto do
plano (alojamento, faturação certificada AT, assinatura digital, Citius, newsletters).

### Fase 8.1 — Férias e ausências (LexVision `erp.office_hr`, V080) — aceite a 18-11-2026

Ordem da fase 8 aprovada a 18-11-2026: Férias e ausências → Salas de reunião → Avenças → Indicadores de gestão; as que
dependem de fornecedor (faturação certificada AT, assinatura digital, Citius, newsletters) ficam para depois das decisões.

- [x] Cada pessoa pede as suas ausências e o Sócio aprova ou recusa com motivo, nunca as próprias (salvo o único aprovador).
      *(Browser: Rui Teixeira (Advogado) pediu férias de 21 a 24/12/2026 → 4 dias úteis, «A aguardar decisão», saldo 22 →
      18; Pedro (Sócio) recebeu a notificação, abriu «Para aprovar» e aprovou. `AbsenceIntegrationTest`: quatro olhos,
      motivo obrigatório, único aprovador com marca.)*
- [x] Os colegas veem só quem está ausente e quando; o tipo e a nota ficam para a pessoa e para quem aprova.
      *(Ana Lopes (Assistente) viu no mapa de dezembro Rui ausente de 21 a 24, sem o tipo; sem «Para aprovar» nem «Dias de
      férias». Pedir a ausência de outra pessoa dá 404. Temas escuro e claro.)*
- [x] O saldo conta dias úteis (sem fins de semana, feriados e encerramentos) contra o direito anual (22 por omissão).
- [x] A Agenda mostra as ausências aprovadas e avisa quem marca um evento com alguém ausente.
      *(Semana de 21/12: «Rui Teixeira — ausente», só leitura; `POST /calendar/availability` com Rui a 22/12 →
      `absent: true`.)*
- [x] Um escritório sem a funcionalidade não a vê (o escritório de teste da fase 6, só com CRM: «Sem permissão»).

### Fase 8.2 — Salas de reunião (LexVision `erp.rooms`, V081) — aceite a 18-11-2026

- [x] As salas de cada delegação são geridas por quem gere as delegações (Sócio e Administrador de Sistema).
      *(Browser: Pedro criou a «Sala Tejo» (Office Tenant A, 8 pessoas) em Atividade Jurídica → Salas de reunião → Gerir
      salas; Ana (Assistente) vê a página sem «Gerir salas». As salas desativam-se, nunca se apagam.)*
- [x] Ao marcar um evento escolhe-se a sala, que passa a ser o local.
      *(Pedro marcou «Reunião com o senhorio» a 25/11, 10:00–11:00, com a Sala Tejo → local «Sala Tejo — Office Tenant A».)*
- [x] Uma sala nunca fica reservada duas vezes à mesma hora, mesmo quando o primeiro evento é de um processo que quem marca não vê.
      *(Uma segunda reserva das 10:30 às 11:30 → 409 «A sala está ocupada nesse horário». `RoomIntegrationTest`: o advogado
      não vê o processo do Sócio e não consegue reservar a mesma hora; cancelar liberta a sala.)*
- [x] Das reservas que não pode abrir, cada pessoa vê só «Ocupada» e as horas.
      *(Ana vê a reserva das 10:00–11:00 sem título nem processo; Pedro vê «Reunião com o senhorio · PROC-2026-000901».)*

### Fase 8.3 — Avenças (LexVision `erp.retainers`, V082) — aceite a 19-11-2026

- [x] Uma avença mensal, trimestral ou anual pertence a um processo do cliente.
      *(Browser: Pedro criou a «Avença de consultoria imobiliária» em Financeiro → Avenças, no PROC-2026-000901, 500,00 € por mês,
      início a 15/08/2026, IVA e retenção 23 %, pagamento a 30 dias.)*
- [x] Os períodos já começados aparecem em «A faturar», por meses de calendário e sem valores proporcionais.
      *(«A faturar (4)»: agosto, setembro, outubro e novembro de 2026, cada um a 500,00 €.)*
- [x] Uma pessoa gera as notas de honorários pendentes, nunca duas para o mesmo período.
      *(Agosto a outubro → «3 nota(s) de honorários gerada(s)»: NH-2026-00002 a 00004, Pendentes, honorários 500,00 €, IVA
      115,00 €, retenção −115,00 €, total 500,00 €, vencimento 19/12/2026. `RetainerIntegrationTest`: o mesmo período outra vez é
      recusado e contado.)*
- [x] Um período pode ser saltado, sempre com motivo.
      *(Novembro saltado com «Pausa acordada com a cliente»; a ficha da avença mostra os quatro períodos com ligação às notas.)*
- [x] Só quem vê e gere o processo trabalha com as suas avenças.
      *(A Assistente recebe 403; o Advogado, sem acesso ao processo, não vê nenhuma avença; outro escritório não vê nada.)*

### Fase 8.4 — Indicadores de gestão (LexVision `erp.kpis`, V083) — aceite a 19-11-2026

- [x] Os indicadores de um período comparam-se com o período anterior da mesma duração.
      *(Browser: Pedro abriu Relatórios → Indicadores de gestão; de 01/01/2026 a 19/11/2026, comparado com 12/02/2025 a
      31/12/2025. Cada cartão mostra o valor anterior e a variação.)*
- [x] Utilização, realização, faturado, recebido, prazo médio de recebimento, prazos cumpridos a tempo, processos abertos e
      encerrados, em dívida e receita recorrente das avenças.
      *(7 h registadas e faturáveis → utilização 100 %; 1050,00 € de tempo aprovado e 240,00 € faturados → realização 22,9 %;
      em dívida 601,20 €; receita recorrente 500,00 € por mês. `KpiIntegrationTest` confirma cada fórmula.)*
- [x] Divisões por advogado, por área jurídica e por delegação, e tendência de 12 meses.
      *(Pedro Varela Pinto, Imigração e Nacionalidade, Office Tenant A; dois gráficos de barras — horas, e faturado com recebido —
      legíveis nos dois temas, com os mesmos valores em tabela.)*
- [x] Cada pessoa vê só o que já vê nos módulos.
      *(A Assistente recebe 403; um Advogado vê só os seus processos e o seu tempo, sem valores nem a divisão por advogado.)*
- [x] A exportação XLSX fica na Auditoria.
      *(Cinco folhas — Indicadores, Por advogado, Por área, Por delegação, Tendência —, sem fórmulas; «Relatório exportado» na
      Auditoria. Ver os indicadores não é registado.)*
