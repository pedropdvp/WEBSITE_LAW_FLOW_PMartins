# Website Standard Base — site e back-office

Next.js 16 + Payload CMS 3.90 + PostgreSQL. Login do back-office com Microsoft 365 (Entra ID).
Autenticação, permissões e registo no Entra: [docs/AUTENTICACAO.md](docs/AUTENTICACAO.md).

## Arranque local

Requisitos: Node 20.18 ou superior, pnpm, Docker Desktop.

```bash
cp .env.example .env.local      # preencher PAYLOAD_SECRET (instruções no ficheiro)
pnpm install
pnpm db:up                      # PostgreSQL em 127.0.0.1:5460
pnpm seed                       # dados de exemplo e logótipo provisório
pnpm dev                        # http://localhost:3300  ·  back-office em /admin
```

O seed só cria o que falta e nunca sobrepõe o que foi editado no back-office.

Antes de existir o registo no Entra, pode testar com `AUTH_ALLOW_LOCAL_LOGIN=true`. O seed cria então três contas de teste (`socio.teste@exemplo.local`, `advogado.teste@exemplo.local`, `assistente.teste@exemplo.local`) com a palavra-passe `SEED_DEV_PASSWORD`. Esta opção é recusada em produção.

## Verificações

```bash
pnpm test        # testes unitários: token Microsoft, associação de contas, sessão, aprovação, contraste
pnpm verificar   # permissões contra o servidor em execução, pela API (como faria um atacante)
pnpm typecheck
pnpm lint
```

## Estrutura

| Pasta | Conteúdo |
| --- | --- |
| `src/auth/` | Login Microsoft (OIDC + PKCE), sessão, associação de contas, estratégia do Payload |
| `src/access/` | Permissões por perfil e regra "só o sócio publica" |
| `src/collections/` | Páginas, Áreas, Equipa, Artigos, Media, Escritórios, Redirecionamentos, Documentos, Utilizadores, Organizações, Auditoria |
| `src/globals/` | Início, Marca, Tema (validação AA), Navegação (até 10 entradas), Idiomas |
| `src/app/(frontend)/` | Site público (por agora: Início, Equipa, perfil de advogado) |
| `src/app/(auth)/auth/` | Rotas `/auth/microsoft`, `/auth/callback/microsoft`, `/auth/logout` |
| `src/i18n/pt-PT.ts` | Painel em português de Portugal |
| `src/seed/` | Carga inicial a partir de `../content/seed.json` |

Tokens de design: `src/styles/tokens.css` é uma cópia de `../design-system/tokens.css` (`pnpm sync:tokens`).

## Ainda por fazer

- Restantes páginas do protótipo (Áreas, Agendamento, Artigos, Contactos, Sobre Nós, legais, 404, mapa do site), pesquisa, assistente, modo claro/escuro e menu móvel.
- Live preview no painel e revalidação das páginas ao publicar (hoje as páginas são geradas a cada pedido).
- Agendamento real (Cal.com e calendários Microsoft 365), pagamentos, email transacional, anti-spam.
- SEO técnico: sitemap.xml, robots.txt, JSON-LD, Open Graph, llms.txt, hreflang.
- Armazenamento S3 na UE, alojamento, migrações de base de dados para produção, CSP completa, monitorização.
