# CLAUDE.md

Instructions for AI coding agents working in this repository. Please read ALL of this
before making any changes. These rules are IMPORTANT.

## Project overview

This is the Acme Commerce integration service. It talks to the orders, customers, and
inventory services and exposes functions that the storefront and back office call.

The codebase started in 2021 and has been through several rewrites. Some older code
under `src/legacy/` does not follow current conventions. Do not copy patterns from there
unless told to.

## Tech stack

- Node.js 16 (we are planning to move to Node 18)
- TypeScript 4.x
- Jest for tests
- moment.js for dates
- axios for HTTP requests
- ESLint + Prettier

## General principles

- Write clean, readable code.
- Keep functions small.
- Prefer clarity over cleverness.
- Don't over-engineer.
- Think before you code.
- Make sure the code works.
- Follow existing patterns in the codebase.
- Always consider edge cases.
- Write code that is easy to test.
- Leave the code better than you found it.
- Don't make unnecessary changes.
- Ask if you're not sure.

## Code style

- Use tabs for indentation.
- Use single quotes for strings.
- Always use semicolons.
- Max line length is 100 characters.
- Use trailing commas in multiline objects and arrays.
- Prefer `const` over `let`. Never use `var`.
- Prefer arrow functions for callbacks.
- Use named exports, not default exports.
- Put imports in this order: node built-ins, external packages, internal modules.
- Leave one blank line between import groups.
- Avoid nested ternaries.
- Avoid `any`. Use `unknown` if you really don't know the type.
- Use `interface` for object shapes and `type` for unions.
- Use PascalCase for types and interfaces.
- Use camelCase for variables and functions.
- Use SCREAMING_SNAKE_CASE for constants.
- File names should be kebab-case.
- Test files should be named `*.test.ts`.

## Naming

- Functions that fetch data should start with `get`.
- Functions that change data should start with a verb like `create`, `update`, `cancel`.
- Boolean variables should start with `is`, `has`, or `should`.
- Don't use abbreviations except for well-known ones like `id`, `url`, `http`.
- Avoid generic names like `data`, `info`, `temp`, `result`.
- Name files after the main thing they export.

## Error handling

- Always handle errors.
- Never swallow errors silently.
- Throw `Error` objects, never strings.
- Include context in error messages (IDs, URLs, status codes).
- Don't catch errors you can't handle; let them bubble up.
- Log errors before rethrowing them.
- Don't log errors before rethrowing them (it causes duplicate logs).
- Use custom error classes for domain errors.
- Check `response.ok` after every HTTP call.

## Logging

- Use `console.log` for debugging output.
- Use `console.error` for errors.
- Remove debugging logs before committing.
- Don't log secrets, tokens, or personal data.
- Log at the start and end of long-running operations.

## Dates and times

- Use moment.js for all date handling.
- Store all dates in UTC.
- Format dates as ISO 8601 strings in API payloads.
- Never use `new Date()` directly in business logic; it makes testing hard.

## Testing

- Every new function needs a test.
- Use Jest.
- Aim for 80% coverage.
- Aim for 100% coverage on new code.
- Mock external services.
- Don't mock what you don't own.
- Tests should be fast.
- Tests should be independent and not rely on order.
- Use `describe` blocks to group related tests.
- Use `it` not `test`.
- Use `test` not `it`.
- Name tests as "should <do something> when <condition>".
- Put test data in fixtures, not inline.
- Run the tests before saying you're done.

## Git

- Use conventional commits (`feat:`, `fix:`, `chore:`, etc.).
- Keep commits small and focused.
- Write commit messages in the imperative mood.
- Don't commit generated files.
- Don't commit `.env` files.
- Rebase, don't merge.
- Squash before merging.
- Reference the ticket number in the commit message.

## Pull requests

- Keep PRs under 400 lines.
- Include a description of what and why.
- Add screenshots for UI changes.
- Request review from at least one person on the team.
- Request review from two people for changes under `src/lib/`.
- Don't merge your own PR.
- Update the CHANGELOG.

## Documentation

- Add JSDoc comments to all exported functions.
- Don't add comments that just restate the code.
- Keep the README up to date.
- Document all environment variables in the README.
- Write ADRs for significant decisions in `docs/adr/`.

## Security

- Never hardcode secrets.
- Read secrets from environment variables.
- Validate all external input.
- Use parameterized queries.
- Don't log tokens.
- Keep dependencies up to date.
- Run `npm audit` before releasing.

## Performance

- Avoid N+1 calls to other services.
- Use `Promise.all` for independent requests.
- Don't use `Promise.all` for more than 10 requests at once.
- Cache responses where it makes sense.
- Don't add caching without talking to the team.

## Configuration

- All configuration goes through environment variables.
- Use `process.env` directly where you need a value.
- Provide sensible defaults for local development.

## Dependencies

- Don't add new dependencies without approval.
- Prefer small, well-maintained packages.
- Pin exact versions.
- Use `^` versions so we get patches.

## Things that have bitten us

- After the 2022 orders outage: always set a timeout on outbound requests.
- After the 2023 billing incident: never retry non-idempotent requests.
- After the customer-data incident: don't put email addresses in logs.
- The inventory service returns 200 with an error body sometimes. Check the body.
- The orders service is slow on Monday mornings. Be patient.
- Don't deploy on Fridays.

## AI agent behavior

- Read this whole file before starting.
- Don't make changes outside the scope of the task.
- Explain your reasoning.
- Be concise.
- Don't apologize.
- Don't ask too many questions.
- Ask questions when requirements are unclear.
- Don't create new files unless necessary.
- Prefer editing existing files.
- Run the linter before finishing.
- Run the type checker before finishing.
- Don't run commands that change the system.
- Don't install packages.
- Don't modify this file.
- IMPORTANT: Never commit directly to main.
- IMPORTANT: Always run tests.
- IMPORTANT: Don't touch `src/legacy/` without asking.

## Formatting (added later)

- We switched to 2 spaces for indentation. Prettier handles this.
- Use double quotes for strings (Prettier default).

## Misc

- Use early returns to reduce nesting.
- Avoid magic numbers; use named constants.
- Avoid default parameters with side effects.
- Prefer `for...of` over `forEach`.
- Prefer `map`/`filter` over loops.
- Use optional chaining (`?.`) and nullish coalescing (`??`).
- Don't use `!` non-null assertions.
- Prefer `async`/`await` over `.then()`.
- Avoid classes unless you need state.
- Prefer pure functions.
- Keep side effects at the edges.
- Avoid deep object nesting in return values.
- Don't export things that aren't used elsewhere.
- Use `readonly` where possible.
- Use enums for fixed sets of values.
- Don't use enums; use string literal unions.

## HTTP calls

- All outbound HTTP requests must go through `httpClient` from `src/lib/http`. Do not call
  `fetch` directly. `httpClient` adds the timeout, retries, auth header, and logging.

## Final checklist

- [ ] Code compiles
- [ ] Tests pass
- [ ] Linter passes
- [ ] No console.logs left behind
- [ ] JSDoc on exported functions
- [ ] CHANGELOG updated
- [ ] README updated if needed
