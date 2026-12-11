# Plano — CRM e ERP do LexVision no back-office do Website Standard

Autoria: Pedro Varela Pinto · Pharus AI Agency · 12-11-2026 · Estado: **aprovado** (12-11-2026)

## 1. Objetivo

Cada escritório de advogados cliente passa a ter, no mesmo back-office do seu website, o **CRM** e o **ERP** do
LexVision (nome visível: LawFlow), atribuídos conforme a sua **conta e plano**. O Administrador da Plataforma (Pharus)
decide o que cada escritório tem; o Administrador de Sistema do escritório decide, dentro disso, o que cada pessoa vê.
O plano cobre as necessidades totais de um escritório; cada escritório recebe só a parte que contratou.

## 2. Decisões tomadas (12-11-2026)

| Tema | Decisão |
| --- | --- |
| Arquitetura | O CRM/ERP continua a ser o **LexVision, como serviço**. Nada é reescrito no Payload. |
| Escritórios | **Um website e back-office por cliente** (como o MLB Legal) e **um CRM/ERP central**, multi-escritório, com cada escritório isolado (RLS). |
| Divisão | **CRM** = relação com clientes. **ERP** = operação do escritório (lista na secção 4). Cada funcionalidade liga-se à parte. |
| Login | **Login único** com MFA para o back-office e para o CRM/ERP. |
| Planos | Planos com **extras** (CRM, ERP e funcionalidades). Ligados à mão pelo Administrador da Plataforma. Cobrança fora do sistema. |
| Permissões | **Em cascata**: plataforma → escritório → utilizador, com os perfis por cima e a API como barreira. |
| Necessidades novas | Faturação certificada AT, Site → CRM automático, Assinatura digital e Citius, Gestão interna do escritório. |
| Alojamento do CRM/ERP | **Suspenso até ao primeiro cliente pagante** (decisão de 12-11-2026). Até lá, as fases 1 a 6 fazem-se e testam-se sem custos: o website em pré-produção na Vercel (gratuito) e o LexVision no computador (Docker, AWS emulada no LocalStack, emails no Mailpit, login local). O valor do AWS entra no preço da venda; a fase 7 só arranca com o cliente fechado. |
| Prioridade | 1.º o website standard a funcionar online; 2.º o CRM/ERP testado localmente, pronto a vender. |

## 3. Arquitetura

```
 Website do cliente (Vercel, um por escritório)          CRM/ERP central (LexVision)
 ┌──────────────────────────────────────────┐            ┌──────────────────────────────────┐
 │ Site público  ── formulários ──────────────── intake ──▶ API Spring (multi-escritório, RLS) │
 │ Back-office Payload                       │            │  · Catálogo de funcionalidades   │
 │  · Conteúdos do site (já existe)          │◀─ direitos ─│  · Direitos por escritório       │
 │  · Menus CRM e ERP ── ligação direta ─────────────────▶│  · Direitos por utilizador       │
 └──────────────────────────────────────────┘            │ Web LawFlow (React)              │
            ▲                                             └──────────────────────────────────┘
            └──────────── login único (Cognito, OIDC + PKCE, MFA) ────────────┘
```

Princípios:

1. **O LexVision é a fonte de verdade** dos planos, direitos, clientes, processos e faturação. O Payload só lê os
   direitos (para mostrar os menus) e nunca guarda dados do CRM/ERP.
2. **O menu é aparência; a API é a barreira** (LexVision §54). Uma funcionalidade desligada é recusada pela API do
   LexVision com `403 FEATURE_DISABLED`, mesmo que alguém chegue ao endereço.
3. **Isolamento**: o website de um escritório só fala com o escritório (tenant) a que está ligado. A ligação é feita pelo
   Administrador da Plataforma e nunca deduzida do pedido (LexVision §13).
4. **Sigilo profissional e RGPD**: nenhum conteúdo jurídico passa pela Vercel nem pelo Payload. O back-office abre o
   LawFlow, que fala diretamente com a API na AWS (ADR-0007 do LexVision).

## 4. Catálogo total de funcionalidades

Cada linha é uma **funcionalidade** com chave estável (ex.: `crm.prospects`). O módulo (CRM/ERP) agrupa-as. As
marcadas «nova» ainda não existem no LexVision.

### CRM — relação com clientes

| Chave | Funcionalidade | Estado no LexVision |
| --- | --- | --- |
| `crm.clients` | Clientes (ficha, documentos de identificação, desativar) | existe (§75.11) |
| `crm.prospects` | Potenciais Clientes (funil, atividades, conversão) | existe (§75.11a) |
| `crm.conflicts` | Conflitos de Interesses (pesquisa e evidência; decisão sempre humana) | existe (§75.11b) |
| `crm.mail` | Correio e Mensagens (Gmail; Microsoft 365 a seguir) | existe (§75.11p-q) |
| `crm.portal` | Portal do Cliente e acessos | existe (§75.21-22) |
| `crm.website_intake` | Site → CRM: formulários do website como Potenciais Clientes | **nova** (fase 5) |
| `crm.marketing` | Marketing: listas com consentimento e newsletters | **nova** (fase 8) |

### ERP — operação do escritório

| Chave | Funcionalidade | Estado no LexVision |
| --- | --- | --- |
| `erp.matters` | Processos (ciclo de vida, partes, equipa) | existe (§75.11) |
| `erp.tasks` | Tarefas | existe (§75.11c) |
| `erp.deadlines` | Prazos (contagem CPC, dupla verificação) | existe (§75.11d) |
| `erp.calendar` | Agenda e sincronização Google/Outlook | existe (§75.11e) |
| `erp.documents` | Documentos (versões, malware, validade) | existe (§75.11f) |
| `erp.templates` | Minutas e Modelos | existe (§75.11k) |
| `erp.time` | Registo de Tempo e tarifas | existe (§75.11g) |
| `erp.expenses` | Despesas | existe (§75.11h) |
| `erp.invoice_drafts` | Pré-faturas | existe (§75.11j) |
| `erp.fee_notes` | Notas de Honorários e preçário | existe (§75.11s) |
| `erp.invoicing_at` | Faturação certificada AT (faturas, faturas-recibo, envio, pagamentos) | **nova** (fase 8) |
| `erp.reports` | Relatórios de Atividade e Gestão | existe (§75.11i) |
| `erp.compliance` | Compliance RGPD | existe (§75.11l) |
| `erp.knowledge` | Base de Conhecimento | existe (§75.11r) |
| `erp.ai` | Inteligência Artificial (AI Gateway) | parcial (§75.11n) |
| `erp.signature` | Assinatura digital (Cartão de Cidadão, Chave Móvel Digital) | **nova** (fase 8) |
| `erp.citius` | Ligação ao Citius e a entidades | **nova** (fase 8, com estudo prévio) |
| `erp.retainers` | Avenças e contratos recorrentes | **nova** (fase 8) |
| `erp.office_hr` | Férias e ausências da equipa | **nova** (fase 8) |
| `erp.rooms` | Salas de reunião | **nova** (fase 8) |
| `erp.kpis` | Indicadores de gestão | **nova** (fase 8) |

Sempre disponíveis, fora dos planos: Painel, O Meu Perfil, Notificações, Suporte, Guia, Auditoria (conforme perfil).

## 5. Planos e direitos

### 5.1 Planos (predefinições, depois ajustáveis à mão)

| Plano | Website | CRM | ERP |
| --- | --- | --- | --- |
| Básico | site até 5 menus | — | — |
| Profissional | até 10 menus, edição de conteúdos | extra | extra |
| Personalizado | tudo configurável | extra | extra |

O **extra CRM** e o **extra ERP** ligam um conjunto predefinido de funcionalidades (por exemplo, ERP «Essencial»:
processos, tarefas, prazos, agenda, documentos; ERP «Completo»: tudo). Escolher um plano preenche os interruptores; depois
cada interruptor muda-se à mão, como já acontece hoje em Plataforma → Plano e funcionalidades no website.

### 5.2 Cascata de permissões

Uma pessoa usa uma funcionalidade **só quando as quatro condições são verdadeiras**:

1. **Plataforma**: a funcionalidade está ligada para o escritório (`tenant_feature`, pelo Administrador da Plataforma).
2. **Escritório**: não está desligada para essa pessoa (`member_feature`, pelo Administrador de Sistema do escritório,
   só dentro do que a plataforma ligou).
3. **Perfil**: o perfil da pessoa tem a permissão da ação (RBAC atual: `CLIENT_READ`, `MATTER_UPDATE`…).
4. **Recurso**: a pessoa tem acesso ao processo ou registo (ABAC, acesso por processo e RLS atuais).

A regra fica num único sítio da API (`EntitlementService`), lida pelo snapshot de autorização (Redis, invalidado após
commit, como os perfis). Regras de segurança mantêm-se: o Administrador de Sistema continua sem acesso a conteúdo jurídico
(§18) e desligar uma funcionalidade nunca apaga dados (voltar a ligar mostra tudo como estava).

## 6. Login único

- **Fornecedor de identidade**: o Cognito central do LexVision (stack aprovada, §7), com MFA obrigatório.
- **Payload**: nova estratégia «Entrar com LawFlow» (OIDC + PKCE contra o Cognito), ao lado das atuais Google e
  Microsoft, que ficam para escritórios sem CRM/ERP. A conta do back-office liga-se à pessoa do LexVision pelo
  `sub` do Cognito.
- **Sair** termina as duas sessões. **Retirar a pessoa** no LexVision corta também o back-office no pedido seguinte.
- Os perfis do back-office do site (Sócio, Advogado, Assistente) passam a vir dos perfis do escritório no LexVision,
  para não haver duas listas de pessoas.

## 7. Fases

Cada fase segue as regras dos dois projetos: migração versionada (LexVision a partir de V076), testes negativos de
autorização e isolamento, auditoria, textos pt-PT, verificação no browser, documentação (CLAUDE §75, SECURITY,
DATABASE_SCHEMA, API_SPEC, Guia).

| Fase | Entrega | Onde |
| --- | --- | --- |
| 1 | **Catálogo e direitos.** Catálogo de funcionalidades (secção 4); tabelas `plan`, `plan_feature`, `tenant_plan`, `tenant_feature`, `member_feature`; `EntitlementService`; recusa `403 FEATURE_DISABLED` em todos os endpoints de cada funcionalidade, verificada por teste como o `EndpointProtectionIntegrationTest`; registo de menus, Ações rápidas, Painel e Guia passam a respeitar os direitos. | LexVision |
| 2 | **Administração.** Administrador da Plataforma: planos e funcionalidades por escritório (com «Repor predefinições do plano»). Administrador de Sistema: funcionalidades por utilizador, dentro do teto. Auditoria `TENANT_FEATURES_CHANGED`, `MEMBER_FEATURES_CHANGED`. | LexVision |
| 3 | **Login único.** Estratégia OIDC do Cognito no Payload, ligação de contas, MFA, Sair global, perfis vindos do LexVision. | ambos |
| 4 | **CRM e ERP no back-office.** Ligação website ↔ escritório (Plataforma do Payload guarda o identificador do escritório no LexVision); grupos de menu CRM e ERP no back-office com as funcionalidades a que a pessoa tem direito (`GET /me/entitlements`), cada uma a abrir o LawFlow na página certa, sem novo login. | ambos |
| 5 | **Site → CRM.** Formulários de contacto e pré-agendamento criam Potenciais Clientes no escritório certo (`POST /intake/prospects`, credencial própria de cada website guardada na Vercel, `Idempotency-Key`, consentimento RGPD registado). A pesquisa de conflitos fica pronta; a decisão continua humana (§28). | ambos |
| 6 | **Modelo para novos clientes.** A base passa a trazer tudo isto desligado por omissão; um guia para ligar um novo escritório (criar o escritório no LexVision, ligar o website, escolher o plano). | Website Standard |
| 7 | **Produção do CRM/ERP central.** Escolher o alojamento (secção 8), aplicar o Terraform, Cognito, SES e domínio. | LexVision |
| 8 | **Funcionalidades novas**, uma a uma, cada uma com a sua decisão de fornecedor: faturação certificada AT (ADR-001), assinatura digital, Citius, avenças, férias e ausências, salas, indicadores, marketing. | LexVision |

As fases 1 a 6 trabalham em local e no ambiente de pré-produção, sem custos novos. A fase 7 é a primeira com custos de
alojamento do CRM/ERP e só arranca com o primeiro cliente pagante.

### Testar sem custos (fases 1 a 6)

| Peça | Onde corre | Custo |
| --- | --- | --- |
| Website e back-office | local (http://localhost:3200) e pré-produção (Vercel, Neon e Blob gratuitos) | 0 € |
| LexVision API e LawFlow | local: `Correr-LexVision.bat` (API em :8080, LawFlow em http://localhost:5173) | 0 € |
| Serviços AWS | LocalStack e SeaweedFS no Docker (emulação local) | 0 € |
| Emails | Mailpit (http://localhost:8025): apanha todos os emails, nada sai do computador | 0 € |
| Login único (fase 3) | fornecedor de identidade local do LexVision em vez do Cognito; o Cognito real só na fase 7 | 0 € |

A integração website ↔ CRM/ERP testa-se com o website local (:3200) a falar com o LexVision local (:8080), sempre com
dados sintéticos. A pré-produção na Vercel não chega ao computador; não se abre o LexVision à internet antes da fase 7.
Cada fase só se dá como aceite com a [lista de aceitação](LISTA-DE-ACEITACAO.md) marcada.

## 8. Decisões ainda em aberto

| Decisão | Quando | Notas |
| --- | --- | --- |
| Alojamento do CRM/ERP central | com o primeiro cliente pagante | AWS de arranque (~60-90 €/mês) ou completa (~200 €/mês, Terraform pronto). O valor entra no preço da venda. |
| Fornecedor de faturação certificada AT | antes da fase 8 | Programa certificado com API (ex.: InvoiceXpress, Moloni, Vendus) ou certificação própria (morosa). |
| Fornecedor de assinatura digital | antes da fase 8 | Chave Móvel Digital e Cartão de Cidadão exigem um prestador qualificado (eIDAS). |
| Citius | estudo na fase 8 | O Citius não tem API pública para terceiros; estudar o que é possível de forma legal (por exemplo, preparar peças e prazos, sem automatizar o envio). |
| Ferramenta de newsletters | antes da fase 8 | Com consentimento explícito e alojamento na UE (ex.: Brevo). |
| Preços dos planos e dos extras | antes de vender | Fora do sistema (decisão comercial). |

## 9. Riscos e cuidados

- **Duas aplicações, um login**: a ligação de contas tem de ser feita pelo `sub` do Cognito, nunca pelo email (evita
  tomar a conta de outra pessoa).
- **Credencial do website** (fase 5): só cria potenciais clientes no seu escritório, com limite de pedidos; é rodada se o
  website mudar de mãos.
- **Desligar não apaga**: um escritório que deixa de ter o ERP mantém os dados (conservação e RGPD continuam a aplicar-se),
  e a exportação dos seus dados é sempre possível.
- **MLB Legal**: fica fora deste plano. É um produto entregue; só recebe estas funcionalidades se o cliente as contratar,
  como qualquer outro escritório.
