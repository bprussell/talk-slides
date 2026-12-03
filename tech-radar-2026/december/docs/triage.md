# Triage of the "before" CLAUDE.md

Presenter reference for the triage slide. Each rule in `scenes/before/CLAUDE.md` goes into
one of three buckets:

- **Delete**: the agent can find it in the repo, it's stale, it's generic advice, or it
  contradicts another rule.
- **Enforce**: it can be checked mechanically, so it belongs in a linter, formatter,
  type checker, ast-grep rule, or hook, not in prose.
- **Keep**: it needs judgment or context the code doesn't show.

## Problems worth pointing at on stage

| Problem | Where in the before file |
|---|---|
| Stale stack: Node 16, TypeScript 4, Jest, moment.js, axios. None are in `package.json`. | Tech stack (lines 16–22) |
| Contradiction: "axios for HTTP requests" vs. "go through `httpClient`, don't call `fetch`" | Line 21 vs. line 228 |
| The rule that matters most for this demo is at line 228 of 239 | HTTP calls |
| Tabs vs. 2 spaces; single vs. double quotes | Code style vs. Formatting (added later) |
| Log errors before rethrowing vs. don't | Error handling |
| `it` vs. `test`; 80% vs. 100% coverage | Testing |
| Use enums vs. don't use enums | Misc |
| `^` versions vs. pin exact versions | Dependencies |
| Two reviewers vs. one; "ask questions" vs. "don't ask too many" | Pull requests; AI agent behavior |
| `process.env` directly, though `src/lib/config.ts` exists | Configuration |
| `console.log` for debugging, though `src/lib/logger.ts` exists | Logging |

## Bucket counts (approximate)

| Bucket | Examples | Rough count |
|---|---|---|
| Delete | "Write clean, readable code", stale stack list, one side of each contradiction, "Don't deploy on Fridays" | ~60% |
| Enforce | Formatting, quotes, semicolons, naming, `any`, `var`, `fetch` → `httpClient`, `console.log` → `logger`, `process.env` → `config`, typecheck, tests | ~30% |
| Keep | Inventory 200-with-error-body, don't retry non-idempotent calls, no emails in logs, legacy folder warning, scope discipline | ~10% |

The trimmed file is `scenes/after/CLAUDE.md` (about 30 lines, down from 239).

The demo enforces one rule (`rules/use-http-client.yml`). The same pattern extends to
`console.log` → `logger` and `process.env` → `config`; each is a few more lines of YAML.
