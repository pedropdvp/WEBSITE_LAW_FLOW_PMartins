# Plano: versões em inglês, francês e espanhol

Autoria: Pedro Varela Pinto · Pharus AI Agency · 24-11-2026

## Objetivo

1. No back-office, o editor escolhe a língua no topo (PT · EN · FR · ES). Todos os itens passam a mostrar e a gravar o
   conteúdo dessa língua: textos, ligações, imagens, vídeos, documentos e metadados.
2. No site, o visitante escolhe a mesma língua no seletor e vê exatamente o que foi publicado para ela. Basta
   atualizar a página, sem novo deploy.
3. O que ainda não estiver traduzido aparece em português, sem página partida. O back-office mostra o que falta
   traduzir.

## Ponto de partida (o que já existe)

| Peça | Estado | Onde |
| --- | --- | --- |
| Localização do Payload com `pt`, `en`, `fr`, `es`, `zh` e recurso ao PT | Feito | `site/src/payload.config.ts` |
| Seletor de língua no topo do back-office | Feito | `components/admin/BotoesTopo.tsx` (`LocalTopo`) |
| Interruptores por língua (EN, FR, ES, CHI) | Feito | `globals/Idiomas.ts` |
| Cerca de 40 campos de texto traduzíveis | Feito | Áreas, Artigos, Páginas, Advogados, Início, Contactos, Rodapé, Links, Media (`alt`), SEO |
| Seletor do site | Só visual: muda de língua mas não carrega outro conteúdo | `components/site/LanguageSelect.tsx` |
| Leitura de conteúdo no site | Sempre em PT (nenhuma chamada passa `locale`) | `lib/site-data.ts` |
| Imagens, vídeos, ficheiros, destinos dos links e slugs | Iguais em todas as línguas | Início, Fundo, Páginas, Artigos, Links, `fields/common.ts` |
| Textos fixos do site (botões, formulários, agendamento, avisos, `aria-label`) | No código, em PT | `components/site/*`, `app/(frontend)/*` |
| SEO multilíngue | Só `pt-PT` (`lang`, `hreflang`, `og:locale`, sitemap) | `lib/seo.ts`, `app/sitemap.ts`, `layout.tsx` |

O site já é dinâmico (`force-dynamic`), por isso o que se publica aparece ao atualizar a página.

## Fase 1 · Back-office: tudo traduzível

### 1.1 Campos que passam a ter um valor por língua

| Onde | Campos | Nota |
| --- | --- | --- |
| Início | vídeo e imagem do destaque, imagens do carrossel, ligações dos botões | Um vídeo por língua (ex.: legendas próprias) |
| Fundo | vídeo, imagem e imagem de capa | |
| Páginas | imagem de cada bloco | Os textos dos blocos já são traduzíveis |
| Artigos | imagem, ficheiro (PDF), endereço das fontes | |
| Links e menus | `endereco` (destino) | Caminhos internos ganham o prefixo da língua sozinhos (Fase 2). Este campo serve para destinos externos diferentes por língua |
| SEO (todas as fichas) | imagem de partilha | O título e a descrição já são traduzíveis |
| Slugs (Páginas, Áreas, Advogados, Artigos) | `slug` | Para URLs traduzidos (`/en/practice-areas/immigration-and-nationality`). A unicidade passa a ser por língua |
| Escritórios | nome de apresentação, morada para leitura (se houver texto) | O horário já é traduzível |

Ficam iguais em todas as línguas:
- o logótipo (regra inviolável: só os ficheiros oficiais do cliente);
- as fotografias dos advogados;
- telefones, emails, NIF, coordenadas e redes sociais.

Campo vazio numa língua: o site usa o valor em PT (`fallback: true`, já ligado). Isto vale também para imagens e
vídeos.

### 1.2 Migração dos dados existentes

Quando um campo passa a traduzível, o Payload muda a coluna para a tabela `_locales`. Sem migração, o valor atual
perde-se.
- Script `scripts/migrar-localizacao.ts`: antes da mudança, lê os valores atuais e grava-os como `pt` depois dela.
- Local (Docker): correr o script com cópia de segurança (`Ativar-Backup-Diario.bat` / `pg_dump`) e confirmar o
  resultado.
- Online (Neon, `push=false`): gerar o DDL a partir do esquema local, aplicá-lo à mão antes do deploy e correr o
  mesmo script contra `DATABASE_URL_UNPOOLED`. Fazer antes uma *branch* do Neon como cópia de segurança.

### 1.3 Ajudas ao editor

- **Estado da tradução** em cada ficha, por baixo do título: `EN ✓ · FR por traduzir · ES por traduzir`. Calculado
  a partir dos campos obrigatórios traduzíveis.
- **Coluna «Traduções»** nas listas (Páginas, Áreas, Advogados, Artigos), para ver o que falta.
- **Botão «Copiar do português»** na ficha, só fora do PT: copia todos os campos traduzíveis do PT para a língua
  atual, como ponto de partida. Não grava sozinho; o editor revê e guarda.
- **Pré-visualização em direto na língua escolhida**: `/pre-visualizar?caminho=…&lingua=en`.
- **Aviso no topo** quando se edita uma língua desligada em Definições › Idiomas («EN ainda não aparece no site»).
- A interface do back-office continua em PT. Só o conteúdo muda de língua.

### 1.4 Publicação

Na primeira versão, «Publicar alterações» publica todas as línguas da ficha de uma vez. O circuito de aprovação do
Sócio mantém-se igual. Publicar cada língua em separado fica para mais tarde (o Payload tem a opção, ainda
experimental).

### 1.5 Estado (24-11-2026)

Feito e verificado na base local:
- **Campos traduzíveis novos** (16): vídeo, imagem e endereço do vídeo do destaque; imagens do carrossel; ligações
  das notícias; fotografia, vídeo, endereço e capa do Fundo; imagem dos blocos das Páginas; imagem, PDF e endereços
  das ligações dos Artigos; destino dos Links; imagem de partilha do SEO. Slug traduzível só em Áreas, Artigos e
  Páginas (`slugField(…, { traduzivel: true })`); advogados e escritórios mantêm o mesmo slug.
- **Obrigatório só em PT** (`fields/localizacao.ts`, aplicado a todas as coleções e globais): os campos traduzíveis
  obrigatórios continuam `required` no back-office, mas sem NOT NULL na base de dados e sem validação nas outras
  línguas quando vazios. Assim uma tradução pode ficar a meio.
- **Painel «A editar em inglês»** no topo de cada ficha com campos traduzíveis, só fora do PT
  (`components/admin/EstadoTraducao.tsx`, `lib/estado-traducao.ts`). Mostra:
  - «N de M textos traduzidos», com a lista do que falta; um texto igual ao PT conta como por traduzir;
  - o aviso se a língua ainda estiver desligada em Idiomas;
  - o botão «Copiar do português». Usa a função `copyDataFromLocale` do Payload, grava como rascunho e não apaga o
    que já estiver traduzido.
- **Migração** (`scripts/migrar-localizacao.ts`): base local migrada, com 42 colunas mudadas para `_locales` e 68
  valores repostos como PT. Cópias em `backups/2026-11-24/antes-localizacao-2213.dump` e
  `backups/localizacao-2026-11-24T22-36-02-358Z.json`.

Feito depois (25-11-2026):
- **Escritórios**:
  - o nome («Lisboa» / «Lisbon») e o rótulo de atendimento («Em Lisboa» / «In Lisbon») passaram a traduzíveis;
  - o endereço (slug), a morada, os telefones e a fotografia ficam iguais em todas as línguas;
  - o aviso para o escritório e o LawFlow recebem o atendimento em português, venha o pedido de que língua vier;
  - base local e Neon migrados com o mesmo script, depois de cópias de segurança
    (`backups/2026-11-25/local-antes-escritorios-1330.dump` e `neon-antes-escritorios-1340.dump`).
- **Coluna «Traduções»** nas listas de Menu (Páginas), Áreas, Advogados e Artigos:
  - mostra «EN ✓ · FR 2/5 · ES 0/5», com a mesma contagem do painel da ficha;
  - nas outras listas, junta-se em «Colunas»;
  - quem já tinha mudado as colunas de uma lista tem de a juntar aí, porque o Payload guarda a escolha de cada
    pessoa;
  - a lista do Menu só mostra páginas que não sejam fixas nem políticas, e na base não há nenhuma.
- A pré-visualização na língua escolhida e a caixa «Tradução jurídica revista» foram feitas nas Fases 2 e 3.

**Neon (pré-produção), antes do deploy desta fase:**
1. Criar uma *branch* do Neon como cópia de segurança.
2. Criar um `.env` temporário fora do repositório (ver a memória `neon-esquema-bd`): `DATABASE_URL` igual a
   `DATABASE_URL_UNPOOLED`, um `PAYLOAD_SECRET` descartável com pelo menos 32 caracteres e
   `NEXT_PUBLIC_SERVER_URL=https://website-std-backoffice.vercel.app`.
3. Correr o ensaio:
   `pnpm exec tsx --env-file=<ficheiro> --tsconfig tsconfig.json scripts/migrar-localizacao.ts < /dev/null`.
   Confirmar que o Neon já tem as colunas do logótipo do modo claro (commit 44a1db7). Se não as tiver, o Drizzle
   pergunta se uma coluna é nova ou um nome novo de outra; sem terminal interativo, o processo fica parado. Nesse
   caso, aplicar primeiro o esquema do commit anterior.
4. Correr o mesmo comando com `--aplicar`.
5. Apagar o `.env` temporário.

## Fase 2 · O site mostra a língua escolhida

### 2.1 Endereços

- O PT fica na raiz, sem mudar nenhum URL atual: `/equipa/ana-ferreira`.
- As outras línguas ganham um prefixo e caminhos traduzidos:

| PT | EN | FR | ES |
| --- | --- | --- | --- |
| `/sobre-nos` | `/en/about-us` | `/fr/a-propos` | `/es/sobre-nosotros` |
| `/equipa` | `/en/team` | `/fr/equipe` | `/es/equipo` |
| `/areas-de-pratica` | `/en/practice-areas` | `/fr/domaines-d-expertise` | `/es/areas-de-practica` |
| `/agendamento` | `/en/book` | `/fr/rendez-vous` | `/es/cita` |
| `/artigos` | `/en/articles` | `/fr/articles` | `/es/articulos` |
| `/contactos` | `/en/contact` | `/fr/contact` | `/es/contacto` |
| `/mapa-do-site` | `/en/sitemap` | `/fr/plan-du-site` | `/es/mapa-del-sitio` |

- Tabela única em `lib/rotas.ts` (segmentos fixos) mais o `slug` de cada ficha na língua certa.
- As páginas passam para `app/(frontend)/[lingua]/…`. O `proxy.ts` reescreve por dentro `/…` para `/pt/…` e
  `/en/team` para `/en/equipa`, sem mudar o endereço que o visitante vê.
- Língua desligada em Idiomas: os seus endereços dão 404 ao público. A equipa com sessão iniciada continua a vê-los
  em pré-visualização.

### 2.2 Leitura do conteúdo

- `leitura()` em `lib/site-data.ts` passa a devolver `locale` e `fallbackLocale: 'pt'`, e todas as chamadas
  `find` e `findGlobal` do site recebem-nos. É uma mudança central, sem mexer página a página.
- A pesquisa (Ctrl/Cmd + K), o mega-menu, o assistente «Encontre o advogado certo», o ticker e o `llms.txt` leem
  na língua da página.
- Bloco que caiu para PT por falta de tradução: recebe `lang="pt-PT"`, para o leitor de ecrã o ler com a pronúncia
  certa (WCAG 3.1.2).

### 2.3 Seletor de língua

- Ativa as línguas ligadas em Idiomas. As desligadas continuam a cinza, com «Brevemente» e `aria-disabled`.
- Ao escolher, abre **a mesma página** na outra língua (`/equipa/ana-ferreira` → `/en/team/ana-ferreira`), através
  dos slugs da ficha em todas as línguas.
- Guarda a escolha num cookie (`wsb-lingua`). Não há redirecionamento automático pela língua do navegador: o
  visitante decide e os motores de busca veem sempre o mesmo conteúdo em cada endereço.
- `<html lang>` passa a seguir a página: `pt-PT`, `en`, `fr`, `es`.

### 2.4 Estado (24-11-2026)

Feito e verificado na base local, com o inglês ligado e traduções de teste (retiradas no fim):
- **Proxy** (`src/proxy.ts`): lê a língua do endereço, reescreve para o caminho interno e passa a língua às páginas
  num cabeçalho.
  - O pedido reescrito volta a passar pelo proxy. Uma marca interna, derivada do `PAYLOAD_SECRET`, impede que a
    língua seja lida duas vezes e que o navegador a force.
  - `/pt/…` redireciona (308) para o endereço sem prefixo.
  - Língua desligada em Idiomas: 404 para o público. Fica visível na pré-visualização da equipa.
- **Rotas** (`lib/rotas.ts`, 9 testes): tabela dos segmentos traduzidos e conversão nos dois sentidos, com os slugs
  traduzidos de Páginas, Áreas e Artigos (`getMapaSlugs`).
- **Leitura** (`lib/site-data.ts`): tudo é lido na língua do endereço, com recurso ao PT campo a campo. Os slugs
  procuram-se na língua e depois em PT: `/en/practice-areas/<slug-pt>` abre a área.
- **Ligações**:
  - `components/site/Link.tsx` substitui o `next/link` em todo o site e põe o endereço na língua da página;
  - a pesquisa e a barra móvel também convertem os endereços.
- **Seletor**: cada língua ligada leva à mesma página nessa língua; `<html lang>` segue a página. Sem cookie e sem
  redirecionamento automático.
- **Pré-visualização em direto** na língua que se está a editar (`/pre-visualizar?lingua=…`).

Ficam para as fases seguintes:
- os textos fixos («Início», «Marcar consulta», «Chegue até nós»…), que continuam em português (Fase 3);
- canónicos, `hreflang`, sitemap e `og:locale` por língua (Fase 4).

**Publicação** (decisão do Pedro, 24-11-2026): a migração do Neon e o deploy em pré-produção fazem-se só quando a
Fase 2 estiver pronta, com as Fases 1 e 2 juntas.

## Fase 3 · Textos fixos do site

Os botões, rótulos, mensagens de erro, passos do agendamento, avisos («A implementar», «Copiado», «Brevemente»),
`aria-label`, página 404 e faixa de cookies saem do código para:

1. **Dicionários tipados** `src/i18n/site/{pt,en,fr,es}.ts`, com as mesmas chaves em todas as línguas. Um teste falha
   se faltar uma chave numa língua.
2. **Global «Textos do site»** (Definições), traduzível e agrupado por secção (Cabeçalho, Agendamento, Formulários,
   Rodapé, Avisos). Campo vazio = texto do dicionário. Assim, todos os textos podem ser alterados no back-office,
   como pedido.

Também nesta fase:
- datas, horas e números com `Intl` na língua da página; o agendamento continua no fuso horário do visitante;
- emails para o visitante (confirmação, lembretes 24 h e 2 h, convite de calendário) na língua em que marcou;
  avisos para o escritório continuam em PT;
- erros de validação dos formulários e do agendamento (`agendamento/actions.ts`) na língua do pedido.

**Páginas legais** (privacidade, cookies, termos, livro de reclamações, acessibilidade): a tradução tem de ser
revista pelo escritório. Até lá, cada língua mostra a versão PT com uma nota a dizer que só ela faz fé.

### 3.1 Estado (25-11-2026)

Feito e verificado na base local, com o inglês ligado e dados de teste (retirados no fim):
- **Dicionário** `src/i18n/site/` (pt, en, fr, es): cerca de 230 textos em 18 secções.
  - Um teste confirma que as quatro línguas têm as mesmas chaves e as mesmas variáveis (`{nome}`, `{escritorio}`…).
  - `{escritorio}` é o nome curto do escritório: a denominação de Definições › Marca até à primeira vírgula.
- **Definições › Textos do site**: um separador por secção e um campo por texto, na língua escolhida no topo.
  - O campo vazio mostra o texto por omissão dessa língua, que vale no site.
  - Na base de dados é um campo JSON traduzível por secção. O PostgreSQL não lê mais de 50 campos traduzíveis de uma
    tabela (`json_build_object` aceita até 100 argumentos), e um campo por texto daria cerca de 230.
  - Um texto alterado só numa língua não aparece nas outras.
- **Site**:
  - todos os componentes e páginas usam os textos da língua: no servidor com `getTextos()`, no navegador com
    `useTextos()`;
  - os campos com texto por omissão em português (título do rodapé, textos do formulário de Contactos, títulos das
    páginas de lista) usam o texto da língua enquanto não forem alterados;
  - datas com `Intl` na língua da página.
- **Formulários**:
  - os erros, os avisos e a confirmação saem na língua da página;
  - o consentimento registado no LawFlow é o texto que a pessoa viu, na língua dela;
  - os avisos para o escritório continuam em português.
- **Páginas legais**: «Página legal» e «Traduções jurídicas revistas» (EN, FR, ES; só Sócio, Advogado ou
  Administrador alteram; não traduzível).
  - Numa língua sem revisão, a página mostra a versão em português (`lang="pt-PT"`) com uma nota na língua.
  - O seed marca as políticas como páginas legais.
- **Menus**: a página atual (`aria-current`) é calculada da mesma forma no servidor e no navegador, sem avisos de
  hidratação.

Nota para o Neon: depois da migração, marcar as páginas legais existentes
(`update paginas set pagina_juridica = true where id in (select _parent_id from paginas_locales where _locale='pt'
and slug like 'politica-%')`).

Emails para o visitante: hoje não há nenhum (só avisos para o escritório). Quando houver confirmação por email,
deve sair na língua em que a pessoa marcou.

## Fase 4 · SEO e IA

- `hreflang` com as línguas ativas e `x-default` para PT, em cada página.
- Canónico por língua, nunca apontado para o PT.
- `sitemap.xml` com as versões de cada página nas línguas ativas e já traduzidas.
- `og:locale` (`pt_PT`, `en_GB`, `fr_FR`, `es_ES`) e `og:locale:alternate`.
- JSON-LD com `inLanguage`, nomes e descrições traduzidos.
- Página em que os campos obrigatórios ainda estão em PT: `noindex` nessa língua até ser traduzida, para não
  publicar conteúdo duplicado.
- `llms.txt` com uma secção por língua ativa.
- Título no modelo «Título | <nome do escritório>» em todas as línguas.

### 4.1 Estado (25-11-2026)

Feito e verificado na base local, com o inglês ligado e uma tradução de teste (retirada no fim):
- **Metadados** (`metadadosPagina`, a partir do caminho interno):
  - canónico na língua da página;
  - `hreflang` com as línguas ligadas em que a página já está traduzida, mais `x-default` para o português;
  - `og:locale` e `og:locale:alternate`;
  - numa língua ainda por traduzir, `noindex` (só se acrescenta; o layout continua a desligar tudo em pré-produção).
- **Página traduzida**: Páginas, Áreas e Artigos contam como traduzidos quando têm slug nessa língua; as listas, as
  fichas dos advogados e Contactos contam sempre (`versaoNaLingua`, em `lib/rotas.ts`).
- **JSON-LD**: URLs na língua da página e `inLanguage` certo. Os `@id` são iguais em todas as línguas, porque são a
  mesma entidade.
- **sitemap.xml**: cada página em cada língua ligada e traduzida, com as alternativas `xhtml:link`.
- **llms.txt**: secção «Outras línguas» com a página inicial de cada língua ligada.
- **robots.txt**: sem alterações (um só sitemap, com as alternativas).

## Fase 5 · Testes e entrega

**Testes automáticos (Vitest)**
- tabela de rotas nos dois sentidos;
- escolha da língua a partir do endereço;
- recurso ao PT campo a campo;
- dicionários completos;
- 404 para língua desligada;
- `hreflang` e sitemap.

**Percurso completo (Playwright, local e pré-produção)**
1. Ligar EN em Idiomas.
2. No back-office, mudar para EN; editar o título do Início e trocar o vídeo do destaque; publicar.
3. Abrir `/en`: aparecem o título e o vídeo novos. `/` continua igual em PT.
4. Em FR, sem tradução: aparece o PT, a ficha diz «FR por traduzir» e a página tem `noindex`.
5. O seletor leva da ficha de um advogado em PT para a mesma ficha em ES.

**Critérios do projeto em todas as línguas:** WCAG 2.2 AA (seletor com teclado e leitor de ecrã), Lighthouse ≥ 95,
LCP < 2,0 s, CLS < 0,05.

**Entrega**
1. Cópia de segurança do Neon.
2. DDL e script de migração.
3. Deploy em pré-produção.
4. Verificação do percurso acima.

Um commit por funcionalidade, pela ordem das fases.

### 5.1 Estado (25-11-2026)

Feito:
- **Neon migrado**:
  - antes, cópia de segurança com `pg_dump` (`backups/2026-11-25/neon-antes-idiomas-0722.dump`; o Neon corre
    PostgreSQL 18, por isso a cópia faz-se com o contentor `postgres:18`);
  - migração em dois passos (primeiro as colunas que passam a traduzíveis, sem os campos jurídicos; depois as colunas
    novas): 42 colunas mudadas, 76 valores repostos em PT;
  - as políticas ficaram marcadas como «Página legal».
- **Deploy em pré-produção**: commit dc6a7f9. As páginas PT abrem; `/en` dá 404 porque o inglês está desligado em
  Idiomas; `/pt/…` redireciona; o sitemap, o `llms.txt`, o `robots.txt` e o back-office respondem. Nos erros de
  execução do Vercel só aparece o aviso antigo do driver PostgreSQL sobre os modos SSL.
- **Lighthouse (telemóvel)**: `/areas-de-pratica` com desempenho 99, acessibilidade 100, boas práticas 100, LCP
  1,4 s, CLS 0 e TBT 60 ms. Acessibilidade 100 também no Início e em Contactos, onde as outras métricas não foram
  medidas (erro de gravação do Lighthouse no Windows, `NO_NAVSTART`). SEO 69 só por causa do `noindex` da
  pré-produção; o `hreflang` e o canónico passam.

**Teste completo em pré-produção** (25-11-2026, com uma conta temporária de Sócio autorizada pelo Pedro e apagada no
fim):
1. Ligar EN em Definições › Idiomas.
2. Na área «Direito Civil», em EN: «Copiar do português», traduzir o nome e a frase, publicar.
3. `/en/practice-areas/civil-law` abre com o texto em inglês, os textos fixos em inglês, `lang="en"`, canónico e
   `hreflang`. A lista das áreas aponta para o endereço novo.
4. Na Política de Privacidade, marcar «EN» em «Traduções jurídicas revistas»: a nota desaparece em
   `/en/politica-de-privacidade` e fica em `/en/politica-de-cookies`.
5. No fim, a pré-produção voltou ao estado de antes: sem traduções, EN desligado, versões originais e sem a conta.

O teste encontrou dois problemas, já corrigidos:
- «Copiar do português» copiava o slug: a versão inglesa ficava com o endereço português e contava como traduzida.
  Agora o slug igual ao PT segue o título traduzido ao gravar e não conta como tradução (commit 6ac9d27).
- Essa primeira correção lia o slug português passando o `req` ao Payload, que mudava `req.locale` para `pt`: uma
  gravação em EN escreveu na versão portuguesa da área. Corrigido (commit f38ffb4), e os dados afetados foram repostos
  a partir da versão anterior, que estava certa. Nenhum outro conteúdo foi afetado.

**Lighthouse noutras línguas** (25-11-2026, base local com EN, FR e ES ligadas; o sistema de permissões não deixou
ligá-las na pré-produção):
- `/en`, `/en/practice-areas`, `/fr/equipe`, `/es/contacto` e `/en/book`: acessibilidade 100, boas práticas 96.
- Os únicos pontos em falta já existiam em português:
  - SEO: só `is-crawlable`, porque o ambiente local não é indexável;
  - boas práticas: `/favicon.ico` com 404, porque a base não tem favicon (Definições › Marca, com o logótipo oficial de
    cada cliente).
- Ordem dos títulos na Equipa (cartões `h3` logo a seguir ao `h1`): corrigida; os cartões passam a `h2` nessa página.
  Acessibilidade 100 em `/equipa` e `/fr/equipe`.
- O desempenho não se mede em modo de desenvolvimento. Em pré-produção, em PT: 99.

**Desempenho noutras línguas na pré-produção** (25-11-2026; EN, FR e ES ligadas só durante a medição, com
autorização do Pedro, e desligadas no fim; Lighthouse 12.8.2, telemóvel, segunda medição de cada página):

| Página PT | Desempenho | LCP | Página noutra língua | Desempenho | LCP |
| --- | --- | --- | --- | --- | --- |
| `/` | 75 | 7,5 s | `/en` | 74 | 7,3 s |
| `/areas-de-pratica` | 96–98 | 1,9–2,3 s | `/en/practice-areas` | 95–98 | 2,1–2,6 s |
| `/equipa` | 78 | 5,7 s | `/fr/equipe` | 81 | 4,9 s |
| `/contactos` | 98 | 2,2 s | `/es/contacto` | 97 | 2,3 s |
| `/agendamento` | 91–97 | 2,2–2,3 s | `/en/book` | 98 | 2,3 s |

- Acessibilidade 100 e boas práticas 100 em todas. SEO 69 só pelo `noindex` da pré-produção.
- As línguas não pesam no desempenho: cada página tem o mesmo resultado em PT e na outra língua. Em qualquer página,
  uma medição em cada três ou quatro sai com LCP de 6 a 8 s; repetida, volta ao normal.
- Problemas que já existiam em PT, corrigidos no mesmo dia:
  - Início: a imagem de fundo da capa era o elemento do LCP, mas tinha `fetchPriority="low"` e esperava 5 s, atrás
    do vídeo (7 MB) e do logótipo animado em GIF (775 KB). Passou a prioridade alta, tanto o fundo da capa como o
    fundo em todo o site (commit 66ba47a).
  - Equipa: o LCP era a fotografia do primeiro advogado, com `loading="lazy"`. A primeira fotografia e a da ficha
    do advogado passam a carregar já, com prioridade alta (commit 2e28c82).
  - Agendamento: CLS de 0,15 em PT. A troca da fonte de recurso pela Work Sans mudava a quebra da linha da faixa
    «A implementar» e empurrava a página. No telemóvel, a faixa passa a ter altura fixa (commit 90bee50).
  - Depois das correções: Agendamento 96–98 com CLS 0,007 (três medições), Equipa 97, Início 98.
- O conteúdo de teste da pré-produção era de uma cliente real e foi substituído pelo do Escritório Exemplo:
  - ficheiros, logótipos, vídeo, fotografias e a conta de envio de emails;
  - pré-produção sem envio de emails até haver uma conta de teste neutra em Definições › E-mails;
  - cada página do Início, da Equipa e do Agendamento pesa agora cerca de 385 KB.
- Lighthouse no Windows: o erro `NO_NAVSTART` desaparece com
  `--chrome-flags="--headless=new --disable-features=site-per-process,IsolateOrigins,BackForwardCache --disable-site-isolation-trials"`.

Por fazer:
- Ligar EN, FR ou ES no site quando o escritório tiver as traduções prontas (Definições › Idiomas).

## Fase 6 · Tradução automática e revisão (25-11-2026)

Pedido do Pedro: preencher automaticamente, a partir do português, todos os textos do site em inglês, francês e
espanhol, com um tradutor gratuito. É uma primeira versão, revista depois por um Assistente, um Advogado ou um
Sócio. Se a revisão for de um Assistente ou de um Advogado, falta o OK final do Sócio.

**Tradutor:** DeepL API Free.
- Gratuita até 500 000 caracteres por mês (um site destes tem uns 30 000 a 60 000 por língua), servidores na UE e
  boa qualidade em textos jurídicos.
- O Google Translate oficial pede uma conta de faturação. O gratuito sem chave não é permitido pelos termos.
- A chave fica só no servidor (`DEEPL_API_KEY`), em `.env.local` e no Vercel.
- O plano gratuito da DeepL pode guardar os textos para melhorar o serviço. Só se envia conteúdo público do site,
  nunca dados de clientes ou de marcações.
- Inglês britânico; francês e espanhol com tratamento formal (vous, usted).
- `TRADUTOR=simulado`, só em desenvolvimento, escreve «[EN] texto» em vez de chamar a DeepL.

**O que se traduz:**
- todos os textos traduzíveis de Menu (Páginas), Áreas, Advogados, Artigos, Escritórios, Links, Redes sociais, Media
  (texto alternativo), Início, Contactos, Rodapé e Textos do site;
- só o que está vazio na língua, ou ainda igual ao português; o que já foi traduzido à mão fica como está;
- o texto formatado mantém o negrito, o itálico e as ligações;
- slugs, endereços, imagens, vídeos e ficheiros não se traduzem (o slug gera-se do título traduzido);
- nas coleções com rascunhos, a tradução fica em rascunho.

**Revisão** (estado por ficha e por língua, em Definições › Traduções):

| Estado | Como se chega | No site |
| --- | --- | --- |
| Sem registo | Ainda por traduzir, ou traduzida pelo Sócio | Mostra a tradução |
| Automática, por rever | «Traduzir automaticamente» | Mostra o português |
| Revista, falta o OK do Sócio | «Marcar como revista» (Assistente, Advogado); ou uma alteração deles a uma tradução visível | Mostra o português |
| Aprovada | «Aprovar tradução» (só o Sócio; ao rever, o Sócio aprova logo) | Mostra a tradução |

- Ao aprovar numa coleção com rascunhos, publica-se a última versão e fecha-se o pedido em Rascunhos.
- Enquanto não estiver aprovada, a ficha aparece em português nessa língua: os textos e o endereço. As imagens e os
  vídeos próprios da língua continuam. O endereço traduzido não entra no menu, no sitemap nem no `hreflang`.
- A pré-visualização da equipa mostra as traduções por aprovar, para as rever.
- O menu lateral mostra, em «Traduções», quantas esperam o OK (Sócio) ou estão por rever (Assistente, Advogado).

**Onde se faz:**
- **Definições › Traduções**: por língua, todas as fichas com os textos traduzidos e o estado; «Traduzir
  automaticamente o que falta» (uma ficha de cada vez, com progresso); ações por ficha.
- **Em cada ficha**, no painel «A editar em…», com a língua escolhida no topo: «Traduzir automaticamente», «Marcar
  como revista», «Aprovar tradução» e o estado com quem e quando.
- **Coluna «Traduções»** nas listas: «EN 6/6 · por rever», «FR ✓».

**Peças:**
- tradutor: `lib/tradutor.ts`;
- recolha e aplicação dos textos: `lib/traducao-automatica.ts` (12 testes);
- regras da revisão: `lib/revisao-traducao.ts` (7 testes);
- servidor: `lib/traducoes-servidor.ts`;
- coleção e endpoints: `collections/Traducoes.ts`;
- hooks de gravação e leitura para o site: `hooks/revisao-traducao.ts`;
- vista: `components/admin/VistaTraducoes*.tsx`.

**O que falta, campo a campo** (26-11-2026): a tabela de Traduções, o painel da ficha e a coluna das listas
separam três casos:
- por traduzir: vazio na língua;
- igual ao português;
- vazio em português: nada a traduzir, preencha primeiro em PT.

Depois de a ficha ser traduzida, um texto igual ao português conta como traduzido, porque foi mantido assim: nome
próprio, a mesma palavra ou texto provisório. Esses textos já não voltam ao tradutor. Antes, o botão «Traduzir»
nunca desaparecia nessas fichas.

Um campo cuja tradução não cumpra uma regra da ficha não impede o resto. Exemplo: a notícia do Início em espanhol
tinha 1027 caracteres, para um limite de 1000. Esse campo fica por traduzir e aparece um aviso.

**Corrigido pelo caminho:**
- a regra de acesso das páginas fixas filtrava pelo slug, que é traduzível. Noutra língua sem slug, a equipa não
  conseguia gravar a tradução. Agora decide pelo slug português;
- a tradução automática pode escrever o texto das entradas do menu, embora estas só se editem no quadro «Menu do
  site».

**Testado na base local** (tradutor simulado, depois reposta como estava):
- **Inglês:** um Assistente traduz uma área (fica em rascunho, com pedido para o Sócio) e não pode aprovar. Marca
  como revista e o site continua em português. O Sócio aprova: publica e o site mostra a tradução. Depois, uma
  alteração do Assistente volta a pedir o OK.
- **Francês e espanhol:** 34 fichas por língua traduzidas, ou seja, tudo o que faltava. O site continua em português
  até à aprovação. A página «Sobre Nós» aprovada em francês aparece em `/fr/fr-sobre-nos`, com o menu francês a
  apontar para lá.

**Para ligar** (uma vez por instalação):
1. Criar a conta gratuita em https://www.deepl.com/pro-api (DeepL API Free). Pede um cartão só para confirmar a
   identidade e não cobra.
2. Copiar a chave (termina em `:fx`) para `DEEPL_API_KEY`: em `.env.local` (local) e nas variáveis do projeto no
   Vercel (pré-produção e produção).
3. Em Definições › Traduções, escolher a língua e carregar em «Traduzir automaticamente o que falta».

Estado (25-11-2026): chave configurada na base local (`.env.local`) e no Vercel (secreta, produção e pré-visualização),
com novo deploy. O limite gratuito desta conta é de 1 000 000 caracteres por mês.

## Fase 7 · Campos por língua com cópia do português (26 e 27-11-2026)

Pedido do Pedro: campos que eram iguais em todas as línguas passam a poder ter um valor diferente em cada uma.
Vazio numa língua, o site mostra o do português («Copiar do português» preenche-o); alterado, vale só nessa língua.
Não são textos para traduzir: não vão ao tradutor automático nem contam como «por traduzir».

**Campos (decisão do Pedro, 27-11-2026; números da lista que lhe foi apresentada):**
- Escritórios: morada, cidade, código postal, telefones, WhatsApp, email (26-11), fotografia e endereço (19).
- Rodapé: telefone geral, email geral e WhatsApp (26-11); título da secção de redes sociais, personalizável e traduzível.
- Escritórios: o Horário continua disponível para tradução automática mesmo quando o texto ainda coincide com o português.
- Marca: denominação, favicon e imagem de partilha (1, 20).
- Equipa: nome, endereço (`/en/team/<slug>`; o slug PT continua a abrir), cédula, fotografia, línguas, LinkedIn (2-7).
- Artigos: tipo, autor, datas, diploma, formato e ligação original (12-14).
- Início: números da faixa de confiança (18).
- Redes sociais: endereço e logotipo da rede (21, 22).
- Fundo: todos os campos (25).
- Listas inteiras por língua (cada língua com as suas linhas, por que ordem): blocos das Páginas (8-10), subáreas e
  perguntas frequentes das Áreas (11), imagens do carrossel e notícias do Início (16, 17).
- Ficam iguais em todas as línguas (A): logotipo do Início (15), visível e ordem das fichas (23), Tema (24) e
  Cabeçalho (26).

**Como está feito** (`src/fields/localizacao.ts`):
- `copiadoDoPT`: campo por língua, marcado em `admin.custom.copiar` (estado da tradução e tradutor ignoram-no). O
  valor por omissão vale só em PT: o back-office lê cada língua sem recurso ao PT, e um «Alerta legislativo» aparecia
  (e ficava gravado) como «Artigo de opinião» em FR.
- `recursoFalsosDoPT` (Fundo): o Payload só recorre ao PT com valores «verdadeiros»; um «Visível» desligado ou um 0 em
  PT passa assim às outras línguas.
- `listaPorLingua`: lista ou blocos inteiros por língua. O estado da tradução compara as linhas com as do PT na mesma
  posição; a tradução automática traduz os textos ainda iguais ao PT; numa tradução por aprovar, o site mostra a
  lista do PT.
- A base de dados ordena e filtra só pela língua pedida, sem recurso ao PT. Por isso os artigos ordenam-se por data
  depois da leitura, e o Advogado edita os seus artigos noutras línguas pelo autor em PT (`autor.pt`).

**Base local:** migrada (cópias em `backups/2026-11-26/` e `backups/2026-11-27/`).

**Neon (pré-produção): atualizado em 27-11-2026.** O esquema online já continha as listas por língua e as estruturas
anteriores dos logotipos do rodapé e do cabeçalho. Não voltar a correr as migrações históricas
`migrar-localizacao.ts` e `migrar-listas-por-lingua.ts` neste estado: o Drizzle pode confundir uma tabela de texto
localizado com tabelas de logotipos. O ensaio foi cancelado sem alterações.

Antes da alteração foi criado e validado o dump `backups/2026-11-27/neon-antes-deploy-5ac0b1a-20261127.dump`
(`postgres:18`, `pg_restore`: 1.602 entradas). O ensaio atual de `scripts/esquema-bd.ts` apresentou 31 instruções,
sem avisos de perda de dados; a aplicação terminou com sucesso. Foram verificadas as quatro colunas novas para o
espaçamento vertical e o título traduzível das redes sociais, incluindo as tabelas de versões. Não foi criada uma
branch do Neon; a cópia de segurança validada foi a proteção usada antes da alteração.

## Ordem e tamanho

| Fase | Tamanho | Depende de |
| --- | --- | --- |
| 1 · Back-office traduzível e migração | Médio | Decisões 2, 5 e 6 |
| 2 · Rotas, leitura e seletor | Grande | Fase 1 |
| 3 · Textos fixos e emails | Médio | Fase 2 |
| 4 · SEO | Pequeno | Fase 2 |
| 5 · Testes e entrega | Pequeno | Todas |
| 6 · Tradução automática e revisão | Médio | Fases 1 a 3 |

As Fases 3 e 4 podem avançar em paralelo depois da 2.

## Decisões (Pedro, 24-11-2026)

1. **Chinês.** Fica configurado mas desligado («Brevemente») e fora deste trabalho. O seletor passa a PT · EN · FR ·
   ES · CHI.
2. **URLs.** Caminhos e slugs traduzidos (`/en/practice-areas/…`).
3. **Quem traduz.** Tradução manual, com o botão «Copiar do português». Alterada a 25-11-2026: também tradução
   automática gratuita (DeepL API Free), revista por Assistente, Advogado ou Sócio, com o OK final do Sócio (Fase 6).
4. **Logótipo e fotografias dos advogados** iguais em todas as línguas. As fotografias dos escritórios também (são
   factuais, como as dos advogados). Imagens, vídeos e ficheiros do conteúdo passam a ser traduzíveis.
5. **Páginas legais.** A tradução é revista por um Sócio ou um Advogado. Cada página legal ganha, por língua, a caixa
   «Tradução jurídica revista», que só esses perfis podem marcar. Até estar marcada, essa língua mostra a versão PT
   com a nota de que só ela faz fé.

Adotadas por omissão (seguem a recomendação, sem objeção):
- **Textos fixos editáveis** no global «Textos do site», com os dicionários do código como texto por omissão.
- **Publicação** de todas as línguas de uma ficha ao mesmo tempo.
