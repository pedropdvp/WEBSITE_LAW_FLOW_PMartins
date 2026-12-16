# AGENTS.md

Ler `CLAUDE.md` antes de qualquer alteração. Em `site/`, ler também `site/AGENTS.md`.

<!-- handoff:learnings:begin -->
## Session Learnings (auto-updated by handoff)

### Implicit Rules
- All replies to user in European Portuguese; PT-PT UI; formal tone
- Ask before publishing/changing online data; each authorization applies only to its own request
- Neon backup (docker postgres:18 pg_dump --dns 1.1.1.1 into git-ignored backups/) before any schema/data change; vercel env pull into scratchpad then delete file immediately; never print credentials
- Docker Desktop only started when needed and stopped afterwards; stop only programs I started
- Law Flow commits end with Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>
- Use node_modules/.bin tools; vitest --testTimeout=60000 in base; payload generate:types + migrate:create (Law Flow only has migrations folder)
- Vercel projects: website-law-flow-pmartins, website-std-backoffice; push to main deploys; repo is public
- Base project must not hold real client data (client name/emails in email settings flagged earlier)
- Chinese (zh) language is switched on in both projects although CLAUDE.md says off; user's decision, not changed

<!-- handoff:learnings:end -->

<!-- codex-notification:instructions -->
## Codex notification signals

For the Codex notification extension, put exactly one of these hidden Markdown comments on its own line at the end of a final reply when applicable:

- <!-- codex-notification:question --> only when you have asked a question and are waiting for the user's answer before you can proceed.
- <!-- codex-notification:task-complete --> only when the entire requested task is complete, relevant checks have passed, and no required work, approval, clarification, deployment or external verification remains pending.

Do not emit a completion signal merely because a turn ended, a plan step finished, a subagent finished, work was interrupted, or you are blocked or waiting for input. If you are continuing independently, emit neither signal. These signals declare your status; they do not independently verify correctness. Never put them inside code fences or quote them as examples in the final reply.
<!-- /codex-notification:instructions -->
