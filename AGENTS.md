# AGENTS.md

Ler `CLAUDE.md` antes de qualquer alteração. Em `site/`, ler também `site/AGENTS.md`.

<!-- handoff:learnings:begin -->
## Session Learnings (auto-updated by handoff)

### Implicit Rules
- Footer media ids light/dark, local: Flow Group 11/12, Law 29/23, AI 27/21, Biz 28/22, Personal 30/24, Paula 25/26; online: 23/24, 25/26, 27/28, 29/30, 31/32, 33/34
- Online Media urls are absolute Vercel Blob URLs
- CREDENCIAIS ONLINE section is on lines 9-10 (account 2 = sócio); never print it
- Neon backup before each schema change: docker postgres:18 pg_dump --dns 1.1.1.1

### Key Decisions
- Decision: light mode uses MONO_BLACK and dark mode MASTER_COLOR for the four Flow sub-brands — Reason: user request, MASTER_COLOR wordmark #D8D8E8 nearly invisible on the light footer
- Decision: Paula Martins logo uploaded to online back-office only (media 33/34), never to git or seed.json — Reason: user explicitly overrode the client-brand rule for pre-production
- Decision: online uploads go through the admin form in Playwright, not REST multipart — Reason: POST /api/media multipart crashes on Vercel (clientUploads config)
- Decision: commit regenerated payload-types.ts separately (20228ca) — Reason: it follows the admin.condition on claro from 253bccc; tsc passes

<!-- handoff:learnings:end -->

<!-- codex-notification:instructions -->
## Codex notification signals

For the Codex notification extension, put exactly one of these hidden Markdown comments on its own line at the end of a final reply when applicable:

- <!-- codex-notification:question --> only when you have asked a question and are waiting for the user's answer before you can proceed.
- <!-- codex-notification:task-complete --> only when the entire requested task is complete, relevant checks have passed, and no required work, approval, clarification, deployment or external verification remains pending.

Do not emit a completion signal merely because a turn ended, a plan step finished, a subagent finished, work was interrupted, or you are blocked or waiting for input. If you are continuing independently, emit neither signal. These signals declare your status; they do not independently verify correctness. Never put them inside code fences or quote them as examples in the final reply.
<!-- /codex-notification:instructions -->
