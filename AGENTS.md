# AGENTS.md

Ler `CLAUDE.md` antes de qualquer alteração. Em `site/`, ler também `site/AGENTS.md`.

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

<!-- codex-notification:instructions -->
## Codex notification signals

For the Codex notification extension, put exactly one of these hidden Markdown comments on its own line at the end of a final reply when applicable:

- <!-- codex-notification:question --> only when you have asked a question and are waiting for the user's answer before you can proceed.
- <!-- codex-notification:task-complete --> only when the entire requested task is complete, relevant checks have passed, and no required work, approval, clarification, deployment or external verification remains pending.

Do not emit a completion signal merely because a turn ended, a plan step finished, a subagent finished, work was interrupted, or you are blocked or waiting for input. If you are continuing independently, emit neither signal. These signals declare your status; they do not independently verify correctness. Never put them inside code fences or quote them as examples in the final reply.
<!-- /codex-notification:instructions -->
