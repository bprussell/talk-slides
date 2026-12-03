# CLAUDE.md

Acme Commerce integration service. It talks to the orders, customers, and inventory
services and exposes functions that the storefront and back office call.

## Context the code doesn't tell you

- `src/legacy/` predates current conventions. Don't use it as an example.
- The inventory service sometimes returns 200 with an error body. Check the body, not
  just the status.
- Never retry non-idempotent requests (anything that creates, cancels, or charges).
- Don't put customer email addresses or tokens in logs.

## How we work

- Keep changes scoped to the task. Ask when requirements are unclear.
- Prefer small, pure functions and early returns over clever code.
- Include IDs, URLs, and status codes in error messages.
- Explain the why in commit messages, not just the what.

## Checks

Team conventions are enforced by checks, not by this file. A hook runs the ast-grep rules
in `rules/` after every edit, and `npm run check` runs them on the whole repo. If a check
fails, fix the code; don't work around the rule.

Before finishing, run `npm run typecheck` and `npm run check`.
