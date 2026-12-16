# Contributing to DapurPintar

Terima kasih sudah mau berkontribusi. Dokumen ini menjelaskan cara kerja repo
supaya perubahan Anda bisa diterima cepat dan tidak merusak apa pun.

Contributions are welcome: bug reports, fixes, documentation, translations,
tests, and new features. By participating in this project you agree to abide by
the [Code of Conduct](CODE_OF_CONDUCT.md).

## Ground rules

- **Bun only.** Never use `npm`, `yarn`, `pnpm`, or `node` for any command in
  this repository. Bun is the runtime, package manager, and test runner.
- **Read the docs first.** The product and technical contracts live in
  [`docs/PRD.md`](docs/PRD.md), [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md),
  and [`DESIGN.md`](DESIGN.md). Product context is in
  [`PRODUCT.md`](PRODUCT.md). If your change contradicts one of them, say so in
  the PR rather than quietly diverging.
- **One thing per PR.** A PR that fixes a bug and redesigns a page is hard to
  review. Keep it focused.
- **No rewritten history.** Don't force-push a branch someone else reviews.

## Getting set up

```bash
git clone https://github.com/FerrDxD/dapur-pintar.git
cd dapur-pintar
bun install
cp .env.example .env       # fill in DATABASE_URL and BETTER_AUTH_SECRET
bun run db:migrate
bun run db:seed
bun run dev
```

The API runs on <http://localhost:3000>, the web app on
<http://localhost:5173>.

### The gates every change must pass

Run all three before opening a PR:

```bash
bun run typecheck   # strict TypeScript across all three workspaces
bun run test        # 43+ unit and integration tests
bun run build       # production builds
```

Integration tests talk to a real PostgreSQL database, so they need
`DATABASE_URL` in your environment. They are designed to be re-runnable and to
clean up the dummy households they create.

## Code conventions

### Language

- **Code, identifiers, comments, DB tables and columns: English.**
- **User-visible strings: Indonesian** — labels, buttons, toasts, empty states,
  error messages. Friendly and natural, not machine-translated.
- **Commit messages and docs: either**, but keep it consistent within one
  file. README is Indonesian; contributor docs are English.

### TypeScript

- `strict: true` everywhere. `any` and `@ts-ignore` are not allowed; use
  `unknown` with narrowing, or infer from a Zod schema with `z.infer`.
- File naming: `PascalCase.tsx` for components, `kebab-case.ts` for everything
  else (hooks, services, routes, utilities).
- Shared types come from `packages/shared`. Never duplicate a schema in the
  frontend and the backend — define it once in
  `packages/shared/src/schemas/` and import it on both sides.

### Structure

- API routes live in `apps/api/src/routes/` and stay thin: validate, call a
  service, respond. Business logic goes in `apps/api/src/services/`.
- Frontend state splits in two: server state through TanStack Query
  (`apps/web/src/hooks/`), client UI state through Zustand
  (`apps/web/src/lib/toast.ts` is the example).
- The web app talks to the API through the type-safe RPC client
  (`apps/web/src/lib/api-client.ts`), never raw `fetch`.

### Data safety

- Every query against `pantry_items`, `shopping_items`, or `cooking_logs` must
  filter by the authenticated user's `household_id`.
- Quantity columns are `DECIMAL(10, 2)`. Round in JavaScript with
  `Number(value.toFixed(2))`; never use `integer`, and never let a float drift
  into the database.
- Anything that changes stock and writes a log at the same time must run inside
  `db.transaction()`.

### UI

- The visual system is documented in [`DESIGN.md`](DESIGN.md) (tokens,
  components, motion grammar). Use its tokens instead of one-off colours and
  shadows.
- Every interactive element needs a visible focus state; icon-only buttons need
  a descriptive `aria-label`. Contrast must stay at WCAG AA (4.5:1 for body
  text). The last Lighthouse run in this repo is `Accessibility 100`.
- Motion follows one grammar: 160ms enter / 120ms exit, at most 8px of travel,
  one easing curve, and everything rests under `prefers-reduced-motion`.
- User-facing copy stays in Indonesian and matches the app's voice.

## Tests

- Unit tests for pure logic live next to the code as `*.test.ts`
  (`matcher.service.test.ts`, `pantry.test.ts`).
- Integration tests for boundaries live next to routes as `*.test.ts`
  (`pantry.route.test.ts`). Use the helpers in `apps/api/src/test-utils.ts`,
  which create real dummy households and clean them up.
- If you fix a bug, add the test that would have failed before your fix.
- If you add a route that reads or writes tenant data, add a cross-household
  test: household A must not see or mutate household B's rows.
- Tests that hit the network must be the exception, not the rule.

## Commit messages

This repo uses [Conventional Commits](https://www.conventionalcommits.org):

```
<type>(<scope>): <summary>
```

Types in use: `feat`, `fix`, `docs`, `chore`, `perf`, `refactor`, `test`,
`security`, `design`, `build`.

Scope is the workspace: `api`, `web`, `shared`. The summary is in the
imperative, lowercase, without a trailing period, and under ~72 characters.

Examples:

```
feat(api): add offset pagination to pantry list
fix(api): correct cup measure conversion for dry ingredients
design(web): stamp chips carry their wash
```

Put the "why" in the body, wrapped at 72 characters, and mention anything you
could not verify.

## Submitting a PR

1. Fork, then create a branch off `main`:
   `git checkout -b feat/short-name` (or `fix/…`, `docs/…`).
2. Make your change in focused commits.
3. Run the three gates above.
4. Push and open the PR against `main`.
5. In the PR description include:
   - what changed and why,
   - how you verified it, including the commands you ran and what they printed,
   - anything you could not verify, and
   - screenshots for UI changes.

Reviewers look for correctness, tenant isolation, test coverage, and consistency
with the design system first, style second. Expect at least one round of
feedback; that is normal.

## Reporting bugs

Not a code contribution? An issue is still welcome. Please include:

- what you did,
- what you expected,
- what happened instead, and
- the browser/OS and screen width if it is a UI problem.

## Recipe data

If you want to add or correct recipes, edit the curated files in
`apps/api/src/db/seed/recipes-id-*.json` (Indonesian title, steps, and
category) rather than writing rows by hand. Ingredients and amounts come from
the import pipeline documented in
[`apps/api/src/db/README-recipes.md`](apps/api/src/db/README-recipes.md), so a
new ingredient needs a mapping in
`packages/shared/src/constants/ingredient-map.ts` first.

## License

Contributions are licensed under the [GNU General Public License v3.0](LICENSE),
the same license as the project. By contributing you agree to that.