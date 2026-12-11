# Escritório Exemplo — System Design & Specification (DESIGN.md)

Documento estruturado para desenvolvimento com **Claude Code**, Tailwind CSS e componentes modernos para a renovação da **Escritório Exemplo — Sociedade de Advogados** (https://escritorio-exemplo.pt/).

---

## 1. Identidade de Marca & Fundamentos Visuais

A identidade preserva e eleva as cores e o prestígio institucional da Escritório Exemplo, com foco em rigor, lealdade, transparência e autoridade jurídica com mais de 20 anos de história.

### Paleta de Cores
- **Navy Principal (Primary):** `#162238` / `#202D4B` (Sobriedade, autoridade institucional)
- **Deep Navy / Background Dark:** `#0d1624`
- **Gold / Bronze Accent (Secundário):** `#C5A880` / `#D4AF37` (Prestígio, linhas de acento, badges de destaque)
- **Soft Gold Hover:** `#B3956B`
- **Superfícies & Fundos:**
  - `Surface Lowest (Cards / Canvas):` `#FFFFFF`
  - `Surface Low (Secções alternadas):` `#F8F9FA`
  - `Surface Container (Bordas subtis):` `#EAECEF`
  - `Surface Dark (Rodapés e Faixas):` `#111A2C`
- **Tipografia & Textos:**
  - `Text Heading / Primary:` `#162238`
  - `Text Body:` `#4A5568`
  - `Text Muted / Legenda:` `#718096`
  - `Text On Dark:` `#F8F9FA`
- **Feedback & Estados:**
  - `Success (Confirmação de Agendamento):` `#2E7D32`
  - `Warning / Alerta:` `#ED6C02`
  - `Error:` `#D32F2F`

### Tipografia
- **Títulos & Cabeçalhos:** Serif elegante de autoridade — *Source Serif 4* / *Playfair Display* / *Cinzel* para H1/H2 de impacto.
- **Corpo de Texto & UI:** Sans-serif legível e moderna — *Inter* / *Plus Jakarta Sans* / *system-ui*.
- **Hierarquia:**
  - `Hero H1:` 48px – 56px (Desktop), 32px – 40px (Mobile), font-weight 700 / 600
  - `Section H2:` 32px – 38px, font-weight 600, acompanhado de kicker/subtítulo dourado em uppercase
  - `Card H3 / Subtítulos:` 20px – 24px, font-weight 600
  - `Body Regular:` 16px, line-height 1.6, color `#4A5568`
  - `Small / Metadados:` 13px – 14px, uppercase tracking-wider para categorias e badges

---

## 2. Arquitetura da Informação & Páginas

### 2.1 Página Início (Modular & Configurável via Back-Office)
1. **Header Institucional:** Seletor PT/EN, contactos rápidos (Lisboa e no Porto), navegação com menu de áreas de prática e botão "Marcar Consulta".
2. **Hero Inteligente (Vídeo / Imagem / Agendado):**
   - Suporte para vídeo HLS/MP4 (<= 30s) sem som em loop com poster image.
   - Detecção automática de poupança de dados e `prefers-reduced-motion` para fallback imediato da foto.
   - Botão visível de Pause/Play para conformidade WCAG 2.2.2.
   - Proposta de valor: *"20 anos de experiência. Vocacionados para defender, com rigor e lealdade, os interesses dos nossos clientes."*
   - Duplo CTA: `[Marcar Consulta]` (Primário dourado/navy) e `[Conhecer a Equipa]` (Secundário outline).
3. **Faixa de Confiança (Trust Bar):**
   - 20 Anos de Experiência
   - 2 Escritórios em Portugal (Lisboa & Porto)
   - Parcerias internacionais (quando existirem)
   - 4 Línguas de Trabalho (Português, Inglês, Francês, Espanhol)
4. **Áreas de Prática (7 Pilares):**
   - Consultoria Jurídica de Investimentos
   - Imigração e Nacionalidade (Vistos Golden, D2, D7, Nacionalidade)
   - Direito Penal
   - Direito Civil
   - Direito Societário e Comercial (Corporate)
   - Direito Imobiliário
   - Direito Administrativo e Fiscal
5. **A Equipa Escritório Exemplo:**
   - Apresentação uniforme dos advogados fundadores e associados (Ana Ferreira, Rui Costa, Marta Lopes, Tiago Matos).
   - Tag de escritório (Lisboa / Porto), cédula OA e link para bio detalhada.
6. **Como Trabalhamos (Metodologia em 4 Passos):**
   - 1. Contacto Inicial
   - 2. Análise Prévia & Conflitos de Interesse
   - 3. Proposta de Honorários Transparente
   - 4. Acompanhamento Contínuo
7. **Artigos & Publicações:**
   - 3 artigos em destaque, filtros por tipologia (Opinião, Alertas Legislativos, Media), tempo de leitura e partilha.
8. **Presença Internacional:**
   - Mapa institucional com hubs estratégicos (Lisboa e Porto).
9. **Módulo de Contactos & Agendamento Integrado:**
   - Cartões informativos de Lisboa (Av. de Berna 35) e Porto (Largo das Forças Armadas 54).
   - Acesso direto ao fluxo de agendamento online.

---

## 3. Especificação do Módulo de Agendamento Online (4 Passos)

1. **Passo 1: Tema & Especialidade**
   - Seleção da Área de Prática (ou subárea prioritária: Vistos, Divórcios, Arrendamento).
   - Resumo breve do caso com aviso estrito de confidencialidade.
   - Campo de verificação preventiva de conflito de interesses (nome da contraparte).
2. **Passo 2: Advogado & Modalidade**
   - Escolha do profissional responsável ou atribuição ao primeiro disponível.
   - Modalidade: Presencial (Lisboa ou no Porto) ou Consulta por Videochamada.
3. **Passo 3: Data e Horário**
   - Sincronização em tempo real (Microsoft 365 / Google Calendar).
   - Seleção de slots disponíveis com fuso horário ajustável (útil para clientes internacionais no estrangeiro).
4. **Passo 4: Dados do Cliente & Confirmação**
   - Nome completo, email, telefone, NIF (opcional para faturação).
   - Consentimento explícito RGPD.
   - Opção de pagamento antecipado: **MB WAY**, **Referência Multibanco** ou **Cartão (Stripe)**.
   - Disparo automatizado: convite de calendário com link seguro de videochamada e lembretes a 24h e 2h.

---

## 4. Requisitos Técnicos, SEO & Conformidade Legal

- **Acessibilidade WCAG 2.1 / 2.2 Nível AA:** Contraste mínimo de 4.5:1 para texto normal, 3:1 para botões e foco visível em todos os elementos navegáveis por teclado.
- **Páginas Legais Incluídas:**
  - Política de Privacidade
  - Política de Cookies (com gestor modular)
  - Termos de Utilização
  - Declaração de Acessibilidade
  - Resolução Alternativa de Litígios (RAL)
- **Estruturação de Dados Schema.org (JSON-LD):**
  - `LegalService` / `Attorney` com moradas de Lisboa e no Porto, horários e geolocalização.
  - `FAQPage` nas áreas de prática para riqueza de resultados no Google (Rich Snippets).
  - Metadados semânticos para LLMs e motores de busca.
