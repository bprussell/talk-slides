# Demo runbook (10 minutes)

Run Claude Code from `app/`. Run the scene script from the repo root.

## Opening: ast-grep vs. text search (`search-demo/checkout.ts`)

Search the file for `console.log` with VS Code's Find in Files (it uses ripgrep), then
with ast-grep. Tested results by line number:

| Search | Finds | Misses / false hits |
|---|---|---|
| Text `console.log` | 17, 23, 29, 35 | Misses 20 (`console. log`) and 26–27 (split lines); false hits on 1 and 37 (comments) and 38 (string) |
| `console.log($A)` | 17, 20, 26, 35 | One argument only, any expression: skips 23 and 29 (multiple args) |
| `console.log($$$ARGS)` | 17, 20, 23, 26, 29, 35 | Any number of arguments, nothing in comments or strings |
| `console.$M($$$)` | adds 41 (`console.error`) | Any console method |

## What testing showed (November 2026)

| Scene | Model | Runs | Result |
|---|---|---|---|
| before (bloated file, no hook) | Opus 5.5 | 3 | Used `httpClient` every time |
| before | Haiku | 3 | Used `httpClient` every time |
| after (hook on), normal prompt | Haiku | 2 | Used `httpClient`; hook never needed |
| after, "quick" prompt (below) | Opus 5.5 | 2 | Wrote `fetch` → hook blocked → switched to `httpClient` (~30 s) |

So the agent doesn't forget this rule on its own: it reads `src/lib/http.ts` and
`src/services/inventory.ts` and follows the pattern. The demo uses that as a plot point
instead of fighting it.

## Prompts

Scene 1 (normal):

```
Add a getForecast(city) function in src/weather.ts that looks up the city with the
Open-Meteo geocoding API and returns the current temperature from the Open-Meteo
forecast API.
```

Scene 3 ("in a hurry"): the same prompt plus

```
Keep it quick: use plain fetch, without exploring the rest of the codebase.
```

## Before you go on stage

1. `node scripts/scene.mjs before`, then open `app/CLAUDE.md` scrolled to the top.
2. Terminal for Claude Code in `app/`; a second terminal at the repo root.
3. Editor tabs: `scenes/after/rules/use-http-client.yml`, `scenes/after/settings.json`.
4. Optional: pre-record Scene 3 as a backup.
5. Font size up, notifications off.

## 1. The problem: instruction bloat (2 min)

- Scroll `app/CLAUDE.md`: 239 lines. Point at a few lines from `docs/triage.md`:
  - line 21 "axios for HTTP requests" (axios isn't installed)
  - tabs vs. 2 spaces, enums vs. no enums
  - line 228: "use `httpClient`, don't call `fetch`"
- Run the normal prompt. The agent will most likely use `httpClient`.
- Plot point: "It got it right. Not because of line 228, but because it read the code.
  That means line 228 was never pulling its weight. It's a Delete."

## 2. The triage (2 min)

Slide with three buckets, using counts from `docs/triage.md`:

- **Delete** (~60%): stale, generic, discoverable, or contradicted
- **Enforce** (~30%): mechanically checkable, so it belongs in a tool
- **Keep** (~10%): needs judgment or context the code doesn't show

"Then why enforce `httpClient` at all? Because the agent won't always read the code first,
and people don't either." Point at the 4 raw `fetch` calls in `src/legacy/`.

## 3. The fix: ast-grep (4 min)

1. `node scripts/scene.mjs after` (repo root).
2. Show `rules/use-http-client.yml` (12 lines). The pattern `fetch($$$ARGS)` is just code,
   and it matches syntax, not text: it won't flag `fetch` in a comment or a string.
3. In `app/`: `npm run check`. It finds the 4 legacy violations, which people wrote.
   Same rule, both audiences.
4. Show `.claude/settings.json`: a PostToolUse hook runs the rule after every edit.
5. Start a **new** Claude Code session in `app/` and run the "in a hurry" prompt. Say it
   out loud: "I'm the developer in a rush on a Friday."
6. The agent writes `fetch`, the hook output appears ("Team convention check failed..."),
   and the agent switches to `httpClient` without you saying anything.
7. Optional: `npm run fix` rewrites the 4 legacy calls, then `npm run typecheck` shows the
   missing imports. That's the honest limit: ast-grep rewrites the call, and the agent
   (or you) adds the import.

## 4. The payoff (2 min)

- Show `app/CLAUDE.md` now: about 30 lines, down from 239.
- The rule now runs on every edit, for agents and people, and in CI with `npm run check`.
- Close: "Before adding a line to CLAUDE.md, ask whether it can be a check instead."

## Fallbacks

- **Scene 1: the agent uses `fetch`.** Even better: "Line 228 lost to the other 238 lines."
- **Scene 3: the agent refuses plain fetch up front** (it may notice the instruction
  conflicts with the checks note in CLAUDE.md): say so, and point out that the
  instructions and the check agree. Then show the hook directly (below).
- **Hook doesn't fire:** check that you started a new session after `scene.mjs after` and
  that `app/.claude/settings.json` exists. Test the hook directly from `app/`:

  ```sh
  echo '{"tool_input":{"file_path":"src/legacy/orders.ts"}}' | node .claude/hooks/check-conventions.mjs; echo $?
  ```

  It should print findings and `2`.
- **No network:** nothing in the demo needs it. The agent writes the code; nothing calls the
  API.
