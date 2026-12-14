# Website Standard Base com Back-Office

Autoria: Pedro Varela Pinto · Pharus AI Agency

## O que é este projeto

Base de desenvolvimento dos websites com back-office para escritórios de advogados, criada a 12-11-2026 a partir do
projeto MLB Legal e independente dele (repositório, base de dados, alojamento, portas e nomes próprios). Cada novo
cliente começa por uma cópia desta base; o MLB Legal segue o seu caminho como produto entregue e não recebe alterações
feitas aqui (nem o contrário).

O site tem uma função: transformar uma visita numa consulta marcada, com confiança e em menos de três cliques. O
escritório altera textos, imagens, logotipo, cores, vídeos e menus sem programador. O conteúdo da base é de um
**Escritório Exemplo** fictício (`content/seed.json`), com logótipo provisório: nunca dados, marca ou fotografias de um
cliente real.

Fonte de verdade, por esta ordem:
1. `design-system/` (tokens, regras e componentes).
2. `docs/DESIGN-institutional-authority.md` e `docs/especificacao-system-design.md` (fontes do design system).
3. Para cada cliente: o plano aprovado desse cliente, guardado na pasta do cliente.

## Ambientes

| Ambiente | Site | Back-office |
| --- | --- | --- |
| Local (`Iniciar-Website-Law-Flow-PMartins.bat`) | http://localhost:3300 | http://localhost:3300/admin |
| Online (pré-produção, Vercel) | https://website-law-flow-pmartins.vercel.app | https://website-law-flow-pmartins.vercel.app/admin |

Local: PostgreSQL no Docker em `127.0.0.1:5460` (projeto Docker `website-law-flow-pmartins`, base `website_lfp`).
Online: Vercel (projeto `website-law-flow-pmartins`, região fra1), base Neon (Frankfurt), ficheiros no Vercel Blob.
Portas, cookies (`lfp_session`), chaves do navegador (`wsb-…`) e base de dados diferem das do MLB Legal, para os dois
projetos poderem correr ao mesmo tempo no mesmo computador.

## Criar um novo cliente a partir desta base

1. Copiar a pasta (sem `node_modules`, `.next`, `.env.local`, `backups`) para a pasta do cliente.
2. Novo repositório privado, novo projeto Vercel, nova base de dados e novo Blob; nunca reutilizar os desta base.
3. Trocar nomes técnicos e portas (`package.json`, `docker-compose.yml`, `.env.example`, `Iniciar-*.bat`).
4. Substituir `content/seed.json`, o logótipo em `assets/logo/` e `site/public/brand/`, e o design system pelos do cliente.
5. CRM e ERP do LawFlow: a base vem com tudo desligado (plano Básico, sem escritório ligado, sem variáveis `LAWFLOW_*`).
   Se o cliente os contratar, seguir `docs/LIGAR-NOVO-ESCRITORIO.md`.

## Regras invioláveis

- **Logotipo do cliente inalterado.** Usar só os ficheiros oficiais entregues pelo cliente, tal como foram entregues
  (fundos claros e versão invertida para modo escuro). Proibido recolorir, inverter, vetorizar por aproximação, recortar
  ou gerar variantes. Sem a versão invertida disponível, o original assenta numa placa branca (`--logo-plate`). Na base,
  `logotipo-exemplo*.png` é só um marcador provisório.
- **Sem dados inventados.** Num cliente, os dados confirmados estão em `content/seed.json` (na base, são fictícios). Campos `null` (cargos, cédulas, telefones, emails, horários, biografias, artigos, textos legais) aparecem com a etiqueta "A implementar". As páginas sem conteúdo abrem com a faixa "A implementar" no topo e texto aleatório (lorem ipsum) até o escritório entregar o texto final.
- **Língua:** PT-PT em toda a interface e conteúdo. Sem vocabulário do português do Brasil. Tratamento formal ("Marque a sua consulta"). Maiúscula só na primeira palavra de títulos e botões.
- **Deontologia (Estatuto da Ordem dos Advogados):** sem nomes de clientes sem consentimento escrito, sem casos identificáveis, sem promessas de resultado; chamadas para ação em linguagem informativa.
- **Acessibilidade:** WCAG 2.2 AA e Decreto-Lei 83/2018. Zoom livre (nunca `user-scalable=0`), foco visível, teclado, leitor de ecrã, alvos de 44 × 44 px.
- **RGPD:** consentimento explícito em cada formulário; nenhum detalhe sensível do caso segue por email; alojamento de dados na UE.

## Stack

- Next.js (App Router, TypeScript) + Payload CMS no mesmo projeto.
- PostgreSQL gerido na UE (Frankfurt).
- Imagens em armazenamento S3 compatível na UE, AVIF/WebP automáticos.
- Vídeo do hero: Mux ou Bunny Stream (HLS), com imagem de capa obrigatória.
- Alojamento: Vercel ou Cloudflare, região UE.
- Agendamento: Cal.com (integrado na marca), calendários Microsoft 365 ou Google.
- Pagamentos: Easypay ou ifthenpay (MB WAY, Multibanco) + Stripe (cartão).
- Pesquisa: Pagefind. Email: Postmark ou Resend + Brevo. Analítica: Plausible ou Matomo sem cookies. Anti-spam: Cloudflare Turnstile. Monitorização: Sentry.
- Fontes alojadas no próprio servidor (`next/font/local` ou ficheiros em `public/fonts`): Source Serif 4 (títulos) e Work Sans (corpo), pesos 400, 500, 600.

A stack está nas decisões em aberto do plano. Confirmar com o Pedro antes de instalar dependências pagas.

## Design system

- Importar `design-system/tokens.css` como base global. `tokens.json` é a fonte; `tokens.css` é gerado a partir dele (claro) mais o modo escuro do protótipo.
- Ler `design-system/README.md` antes de qualquer ecrã: cor, tipografia, grelha, profundidade, formas e acessibilidade.
- Componentes de referência em `design-system/components/` (README + preview + `bundle.css`): Button, Card, Input, Chip, Divider. Recriar como componentes React com os mesmos tokens e classes de estado.
- Pontos críticos de contraste:
  - `bronze` só em traços e marcas;
  - kickers em `bronze-deep` (claro) ou `bronze-light` (escuro);
  - campos com borda `outline`;
  - `ink-muted` só a 24px ou mais;
  - `warning` só em ícones.
- Sem formas pílula, sem gradientes, sem sombras em cards (só `shadow-overlay` em menus e modais).

## Mapa do site (7 entradas fixas, até 10)

Início · Sobre Nós · Equipa · Áreas de Prática (mega-menu) · Agendamento · Artigos & Publicações · Contactos. Mais: página por advogado, página por área (7), página por escritório (2), Honorários, 5 páginas legais, Mapa do site em HTML, 404 personalizada.

URLs limpos: `/areas-de-pratica/imigracao-e-nacionalidade`, `/equipa/ana-ferreira`, `/en/practice-areas/...` (línguas inativas fora do índice).

## Comportamentos do site

- Barra superior com logotipo, pesquisa (Ctrl/Cmd + K, resultados agrupados, tolerante a erros), "Marcar consulta" fixo, botão claro/escuro (segue o sistema, guarda a escolha, aplicado antes da pintura) e seletor PT · EN · FR · ES · CHI (cada língua ligada em Definições › Idiomas abre o conteúdo dessa língua; as desligadas a cinza com "Brevemente" e `aria-disabled`; o chinês fica desligado). Plano: `docs/PLANO-IDIOMAS-EN-FR-ES.md`.
- Cabeçalho que encolhe ao descer e reaparece ao subir; menu móvel em ecrã inteiro; barra inferior móvel Ligar · Marcar · WhatsApp.
- Agendamento em 4 passos com barra de progresso, Voltar que preserva escolhas e rascunho guardado no navegador:
  1. Tema: área sugerida a partir da frase, campo da contraparte para verificar conflitos.
  2. Advogado e modalidade.
  3. Data e hora em botões grandes, no fuso horário do visitante, com reserva de 10 minutos.
  4. Dados: 5 campos, NIF opcional, RGPD, pagamento opcional.
- Confirmação por email, convite de calendário, ligação de vídeo e lembretes 24 h e 2 h antes.
- Assistente "Encontre o advogado certo" (3 perguntas), migalhas de navegação, copiar morada com aviso "Copiado", ligações Google Maps, Apple Maps e Waze.

## Back-office (Payload)

Coleções: Páginas (blocos), Áreas, Advogados, Artigos, Escritórios, Media, Utilizadores. Globais: Marca (denominação, favicon, imagem de partilha), Início (o logotipo fica só em Início → Cabeçalho, uma versão por modo, imagem ou vídeo), Tema (cores com validação AA), Navegação (até 10 entradas), Idiomas (interruptores), Redirecionamentos.

Perfis: Sócio, Advogado, Assistente (matriz de permissões na secção "Área reservada" do plano). SSO Microsoft 365 ou Google com 2FA. Histórico de versões, aprovação do sócio antes de publicar, live preview.

## SEO e IA

Metadados por página com modelo "Título | <nome do escritório>", sitemap.xml, robots.txt com política para robôs de IA, canónicos, hreflang, Open Graph, `llms.txt`. Dados estruturados JSON-LD:
- LegalService + Organization;
- LegalService por escritório;
- Person por advogado;
- Service + FAQPage por área;
- Article por artigo;
- BreadcrumbList.

Conteúdo renderizado no servidor.

## Critérios de aceitação (telemóvel, 4G)

LCP < 2,0 s · INP < 200 ms · CLS < 0,05 · Lighthouse ≥ 95 nas quatro categorias · Início < 1 MB sem vídeo · WCAG 2.2 AA · cabeçalhos de segurança A+ · disponibilidade ≥ 99,9%. Checklist dos 21 elementos essenciais no plano.

## Decisões em aberto (perguntar antes de assumir)

Stack final · consulta paga e valor · calendários (Microsoft 365 ou Google) · software de gestão de processos · calendário de ativação EN/FR/ES/CHI e variante do chinês · sessão fotográfica e vídeo · responsável pelos conteúdos.

## Como trabalhar neste repositório

- Antes de cada fase, ler a secção correspondente do plano.
- Commits pequenos, por funcionalidade. Ambientes: desenvolvimento, pré-produção, produção.
- Nunca colocar segredos no repositório; usar `.env.local` (ver `.env.example` quando existir).

<!-- handoff:learnings:begin -->
## Session Learnings (auto-updated by handoff)

### Implicit Rules
- Interface and all replies to the user in European Portuguese
- Next.js 16 + Payload 3.90.2 under site/; tests: pnpm test, pnpm test:integracao (needs local Postgres in Docker and a database ending in _integracao; integration setup exists only in Law Flow)
- Law Flow online: Vercel project website-law-flow-pmartins; base: website-std-backoffice; push to main deploys both
- Online database schema was created by dev push; vercel env pull gives the database URLs; delete the pulled file right after use
- Neon backup before any schema or data change: docker postgres:18 pg_dump with --dns 1.1.1.1, into the git-ignored backups folder
- Docker Desktop is started only when needed and stopped afterwards
- Footer media ids light/dark, local: Flow Group 11/12, Law 29/23, AI 27/21, Biz 28/22, Personal 30/24, fifth brand 25/26; online: 23/24, 25/26, 27/28, 29/30, 31/32, 33/34; online media URLs are absolute Vercel Blob URLs
- Credential documents are never printed or committed
- Ask before publishing or changing online data

### Key Decisions
- Decision: translator and status counter skip the field named id — Reason: Payload adds it as text to every array and block; each language needs its own
- Decision: repaired saved draft versions with a one-off transactional script after a Neon backup, no repair code in the app — Reason: one-time damage, publishing the fix only protects new translations
- Decision: SetStepNav in the Translations view — Reason: the custom view replaces Payload's list, which normally sets the breadcrumb; with empty breadcrumb the home icon is not a link
- Decision: light mode uses MONO_BLACK and dark mode MASTER_COLOR for the four Flow sub-brands — Reason: user request, master wordmark nearly invisible on light footer
- Decision: a client's own logo was uploaded to the online back-office only (media 33/34), never to git or seed.json — Reason: user overrode the brand rule for pre-production
- Decision: online uploads go through the admin form in Playwright, not REST multipart — Reason: multipart POST to media crashes on Vercel
- Decision: regenerated payload-types.ts is committed separately — Reason: it follows the admin.condition on the light logo field

<!-- handoff:learnings:end -->
