# Website Standard Base com Back-Office

Autoria: Pedro Varela Pinto · Pharus AI Agency

Base de desenvolvimento para novos clientes (escritórios de advogados): site público e back-office no mesmo projeto,
com conteúdo de um Escritório Exemplo fictício.

| Pasta ou ficheiro | O que tem |
| --- | --- |
| `CLAUDE.md` | Regras, stack, ambientes e como criar um novo cliente a partir desta base. |
| `Iniciar-Website-Law-Flow-PMartins.bat` | Liga a base de dados, o site (http://localhost:3300) e o back-office (/admin) com um duplo clique. |
| `Ativar-Backup-Diario.bat` | Cópia de segurança diária local (base de dados e ficheiros), 30 dias em `backups/`. |
| `site/` | O código (Next.js + Payload CMS). Arranque e verificações em `site/README.md`. |
| `design-system/` | Tokens, regras e componentes de referência. |
| `assets/logo/` | Logótipo provisório do Escritório Exemplo (substituir pelo do cliente). |
| `content/seed.json` | Dados fictícios carregados pelo seed. |
| `docs/` | Fontes do design system, o plano de integração do CRM e ERP do LexVision (`PLANO-CRM-ERP-NO-BACKOFFICE.md`) e o guia para ligar um novo escritório ao LawFlow (`LIGAR-NOVO-ESCRITORIO.md`). |
