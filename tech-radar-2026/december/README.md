# ast-grep demo: from instructions to checks

Demo repo for a 10-minute lightning talk that pairs two Thoughtworks Tech Radar Vol. 35
(November 2026) blips: **Agent instruction bloat** (Techniques, Caution) and **ast-grep**
(Tools, Trial).

The story: a 239-line CLAUDE.md full of stale and contradictory rules → triage each rule
into Delete / Enforce / Keep → enforce the important one with a 12-line ast-grep rule and a
Claude Code hook → the agent breaks the rule, the hook catches it, and the agent fixes its
own code.

## Slides

Open [`slides.html`](slides.html) in a browser. Use the arrow keys or click to move between
slides, press **N** for speaker notes and **F** for full screen. It's a static copy of the
Claude Design deck; `assets/` holds the logo it uses.

## Layout

The agent runs in `app/`. Everything else is presenter material and lives outside `app/`,
so the agent can't read the answer while it explores the codebase.

| Path | Purpose |
|---|---|
| `app/src/lib/http.ts` | The team's `httpClient`: same shape as `fetch`, plus timeout, retries, auth, logging |
| `app/src/services/inventory.ts` | Current-style code that uses `httpClient` |
| `app/src/legacy/*.ts` | Older code with 4 raw `fetch` calls (pre-existing violations) |
| `scenes/before/CLAUDE.md` | The bloated instructions file (239 lines) |
| `scenes/after/CLAUDE.md` | The trimmed file (~30 lines) |
| `scenes/after/rules/use-http-client.yml` | The ast-grep rule: flags `fetch(...)`, suggests the fix |
| `scenes/after/hooks/check-conventions.mjs` | PostToolUse hook: scans the edited file, exits 2 with findings |
| `scenes/after/settings.json` | Claude Code settings that register the hook |
| `scripts/scene.mjs` | Copies a scene into `app/` and resets `app/src/` |
| `docs/triage.md` | Presenter notes for the triage slide |
| `search-demo/checkout.ts` | The `console.log` variants for the live ripgrep vs. ast-grep search |
| `search-demo/console-rules.yml` | Example ast-grep rules, from a basic pattern to constraints and `has` |
| `RUNBOOK.md` | Step-by-step demo script with prompts and fallbacks |

## Setup (once)

```sh
cd app && npm install && cd ..
node scripts/scene.mjs before
```

The scene script resets `app/src/` with git, so commit `app/src/` before switching scenes.

Requires Node 18+ and Claude Code. ast-grep comes from `@ast-grep/cli` in
`app/package.json`, so there's nothing to install globally.

## Commands

From the repo root:

```sh
node scripts/scene.mjs before   # bloated CLAUDE.md, no rule or hook; resets app/src
node scripts/scene.mjs after    # trimmed CLAUDE.md + rule + hook; resets app/src
```

From `app/` (after scene only, since the rule is copied in by the scene):

```sh
npm run check       # ast-grep scan of the whole app
npm run fix         # apply the rule's rewrite everywhere
npm run typecheck   # tsc --noEmit
```

Files the scene script copies into `app/` are git-ignored, so switching scenes never
dirties the repo.
