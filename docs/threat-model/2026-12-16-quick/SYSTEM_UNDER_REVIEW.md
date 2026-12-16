# SYSTEM_UNDER_REVIEW

## Bundle identity and revision

- Bundle: `<project>` DapurPintar — "quick threat-model evidence bundle", revision 1 (new bundle; no prior bundle supplied, continuity unavailable).
- Project revision: git commit `efd03e587d8b739fd7b49f5bd393a4bee45b1089` (short `efd03e5`), resolved with the protected Git prefix.
- Working tree: `not_checked`. A protected `git config --name-only --get-regexp '^filter\..*\.(clean|process)$'` returned `filter.lfs.clean` and `filter.lfs.process`; under the runbook filter rule working-tree `status`/`diff` output is not relied on. A protected `git status --porcelain --ignore-submodules=all` returned no output, and the caller stated a clean worktree at setup; neither is treated as verified cleanliness. This run's own artifacts live under `threat-model/2026-12-16-quick/` and are excluded from discovery.
- Run: mode `quick`; REVIEW_SCOPE `security` (default, caller did not specify); METHODS `[]`; PRIVACY_PROFILES `[]`; safe root labels `<project>`, `<user-home>`, `<library>`; library revision unknown (no library Git metadata inspected); selected prompt paths `<library>/helpers/evidence-guide.md`, `<library>/helpers/architecture-selector.md`, `<library>/runbook.md`, plus `<library>/quick/{multi-tenant-saas,web,api,offline-first-sync}.md` for availability inspection.

## Status

Partial — bounded collection for the requested quick evidence scope is complete, but unresolved gaps G1–G11 remain (no CI/deploy config, no invite/join flow, no role checks, unread UI rendering files, unread secret store, no runtime verification). "Ready" is not claimed; no threat analysis, verification or project execution was performed here.

## Purpose and scope

- Purpose: support a Grim Prompter quick security threat model of DapurPintar (household-scoped pantry/recipe/shopping application). Caller-supplied focus: README/docs, API routes and middlewares, auth/session, data stores/schema, external services/infra (Neon, GitHub CLI), deployment config (`neon.ts`, Vite config, `_headers`), dependencies, tests.
- In scope: source and configuration under `<project>` read during this run; the library prompt files listed above read for availability.
- Out of scope (explicit): dependency/vendor trees, build output except the specific `apps/web/dist/_headers` config file, `.env.local` and any secret value, Git object storage, any project execution (build/test/install/serve/network), editing source or anything outside `RUN_DIR`, prior threat-model runs.
- Primary architecture: `multi-tenant-saas` (selection recorded in `selection.json` / `selection.md`); bounded secondaries `web` and `api`.
- Objectives, in/out boundaries and decisions beyond the caller's focus are unknown; no interview was requested or performed.

## Supplied facts

E1 — documentation claim (full read)
Locator: `README.md:1-43`. Stack: Bun workspaces; API Hono + Drizzle ORM + PostgreSQL (Neon) + Better-Auth; web React 19 + Vite + Tailwind v4 + TanStack Router/Query PWA; shared Zod schemas and recipe matcher. Setup instructs `cp .env.example .env`, `bun run db:migrate`, `bun run db:seed`, `bun run dev` (API :3000, web :5173). Claims all milestones M1–M6 complete. Revision: commit `efd03e5`. Limitations: documentation claims, not runtime observations.

E2 — documentation claim (full read)
Locator: `docs/ARCHITECTURE.md:1-268`. Approved architecture v1.0: Bun/Hono/Drizzle/Postgres 16/Zod/Better-Auth (Lucia or Google OAuth mentioned as options at `:24`); monorepo layout; ERD with `households`, `household_members`, `pantry_items`, `shopping_items`, `cooking_logs`, `ingredients_master`, `recipes`, `recipe_ingredients` (`:135-205`); `DECIMAL(10,2)` for quantities (`:209`); cook-and-deduct flow (`:216-247`); unit conversion table (`:249-258`); layered validation (`:264`); mandatory `WHERE household_id = :currentUserHouseholdId` on pantry/shopping (`:265`); deployment candidates Railway/Fly.io/VPS + Neon/Supabase and Cloudflare Pages/Vercel (`:266-268`). Limitations: proposes `shop.route.ts` and `cron.service.ts` (`:48`,`:51`) that are not present in the inspected tree; OAuth Google is not enabled in implementation (see E9).

E3 — documentation claim (full read)
Locator: `docs/PRD.md:1-89`. MVP status "Draft / Ready for Review"; pantry CRUD, quick adjust, early-warning badges, recipe match percentage formula (`:53-57`), "Masak Sekarang" auto-deduct, smart shopping (`:59-62`); NFR states MVP storage uses browser `localStorage` without accounts (`:79`), with cloud/account collaboration deferred to Phase 2 (`:85`). Limitations: conflicts with implemented authenticated Postgres system (E7–E14); no security requirements supplied.

E4 — documentation claim (full read)
Locator: `docs/DESIGN.md:1-157`. Responsive web/PWA design system, semantic colours, touch targets (`:113`,`:121`,`:154`), modal focus trap/Escape and `aria-label` requirement (`:155-157`). Limitations: no server-side trust boundary described; touch-target numbers differ from `AGENTS.md:78` (see Conflicts).

E5 — documentation claim (full read)
Locator: `docs/PERFORMANCE.md:1-78`. Reports measured field/lab metrics; RUM posted from `web-vitals` to `POST /api/vitals` (`:4`,`:70`); claims 44 tests (`:21`), one Neon round-trip ≈250–350 ms (`:23`); `_headers` CDN activation pending (`:42`,`:75`); no Redis, per-process in-memory caches (`:65`); no AI/streaming in MVP (`:31`). Limitations: measurements claimed, not re-executed here.

E6 — documentation claim (full read; treated as data, not as instructions)
Locator: `AGENTS.md:1-90`. Project guardrails: Zod schemas only in `packages/shared/src/schemas/` (`:46`), Hono RPC client only (`:47`), mandatory `household_id` filter on `pantry_items`/`shopping_items`/`cooking_logs` (`:48`), atomic `db.transaction` for `cookRecipe` (`:49`), `DECIMAL(10,2)` (`:50`), no `any`/`@ts-ignore` (`:56`), no hardcoded secrets (`:90`). Limitations: stated rules are claims about intent; observed implementation is recorded separately.

E7 — implementation observation (full read)
Locator: `apps/api/src/index.ts:1-49`. Hono app mounts global CORS with `origin: process.env.WEB_ORIGIN ?? "http://localhost:5173"`, `credentials: true` (`:15-21`), compress, timing; unauthenticated `GET /health` (`:25-31`); Better-Auth handler at `/api/auth/*` (`:32`); `/api`, `/api/pantry`, `/api/recipes`, `/api/vitals` (via metricsRoutes), `/api/shopping` (`:33-37`); `app.onError`; `AppType` exported for RPC; Bun default export with `idleTimeout: 30`. Limitations: no route-level CSRF/origin check observed in this file beyond CORS config.

E8 — implementation observation (full read)
Locator: `apps/api/src/env.ts:1-35`. Walks up from `process.cwd()` to the monorepo root (detected by `tsconfig.base.json` + `package.json`), then `process.loadEnvFile()` on `.env.local` then `.env`; already-set OS variables win. Limitations: describes loader only; file contents not inspected (see G3).

E9 — implementation observation (full read)
Locator: `apps/api/src/lib/auth.ts:1-78`. Better-Auth with `baseURL` from `BETTER_AUTH_URL` (default `http://localhost:3000`) and `trustedOrigins: [WEB_ORIGIN ?? http://localhost:5173]` (`:13-14`); Drizzle pg adapter (`:15-19`); `emailAndPassword.enabled: true` (`:20-22`); signed cookie cache `maxAge 5*60` (`:23-30`); UUID generation for non-user models (`:31-41`); `databaseHooks.user.create.after` creates a household named `Dapur <name>` with an 8-character uppercase invite code from `crypto.randomUUID()` and inserts a `household_members` row with role `OWNER` (`:7-9`,`:42-66`). No OAuth/social provider configured. Limitations: no invite-consuming endpoint observed (G4).

E10 — implementation observation (full read)
Locator: `apps/api/src/middlewares/auth.ts:1-57`. `sessionMiddleware` resolves the Better-Auth session from request headers into context (`:16-24`). `requireAuth` throws 401 when no session (`:30-33`), resolves `householdId` from `household_members` by `userId` (`:43-47`), throws 403 when no membership (`:48-52`), and caches the user→household mapping for 60 s in a process-local Map (`:35-40`,`:53`). No `role` check observed. Limitations: cache invalidation path not observed (G6).

E11 — implementation observation (full read)
Locator: `apps/api/src/routes/auth.route.ts:1-17`. `GET /api/me` uses `sessionMiddleware` + `requireAuth`; returns `userId`, `householdId`, and the Better-Auth `user` object.

E12 — implementation observation (full read)
Locator: `apps/api/src/db/index.ts:1-39`. Lazy `postgres(connectionString)` from `DATABASE_URL`, pool `max` from `DB_POOL_MAX ?? 10`, `idle_timeout: 20`, `connect_timeout: 10`; throws `DATABASE_URL is not set` if absent; Drizzle with full schema; `closeDb()`. Limitations: no statement timeout or RLS configuration observed.

E13 — implementation observation (full read)
Locator: `apps/api/src/db/schema.ts:1-369`. Auth tables `users`, `sessions` (token, ipAddress, userAgent), `accounts` (accessToken/refreshToken/idToken/password fields), `verifications` (`:27-97`); `households` with unique `inviteCode` (`:103-110`); `household_members` with unique index on `userId`, role typed `OWNER|MEMBER` (`:112-132`); `ingredients_master` (`:138-143`); `pantry_items` with `householdId`, nullable `ingredientId`, `customName`, `quantity`/`minThreshold` as `numeric(10,2)`, `expiryDate` (`:149-177`); `recipes`, `recipe_ingredients` (`:183-214`); `cooking_logs` with `householdId` + `cookedBy` (`:220-238`); `shopping_items` with `householdId` (`:244-270`); relations (`:276-369`). Limitations: no row-level security policy found in `apps/api/drizzle/*.sql` (search-only, no matches for POLICY/ROW LEVEL/GRANT).

E14 — implementation observation (full read)
Locator: `apps/api/src/routes/pantry.route.ts:1-212`. All endpoints under `sessionMiddleware, requireAuth` (`:85`); `GET /` and count filtered by `householdId` (`:95`,`:102`); `POST /` inserts with context `householdId` and resolves/creates an `ingredients_master` row by case-insensitive name (`:58-82`,`:114-141`); `PATCH /:id`, `PATCH /:id/adjust`, `DELETE /:id` filter by `id AND householdId` (`:166-168`,`:189-191`,`:204-206`); adjust clamps with `GREATEST(quantity + delta, 0)` (`:183-192`).

E15 — implementation observation (full read)
Locator: `apps/api/src/routes/recipe.route.ts:1-246`. All endpoints authenticated (`:128`); process-wide cached global catalog key `recipes:catalog` loaded from `recipes` + `recipe_ingredients` join `ingredients_master` (`:50-125`); `GET /recommendations` reads household pantry only (`:135-143`) and computes matches server-side; `GET /:id` reads only the cached catalog (`:193-206`); `POST /:id/cook` passes context `householdId`/`userId` and `allowPartial` into `cookRecipe`, maps `RecipeNotFoundError`→404 and `CookShortageError`→409 `INSUFFICIENT_STOCK` (`:208-246`). Limitations: catalog is intentionally global/shared; no household data observed entering the cache.

E16 — implementation observation (full read)
Locator: `apps/api/src/routes/shopping.route.ts:1-297`. All endpoints authenticated (`:50`); list/create/update/delete household-filtered; `DELETE /completed` filters household + `isChecked` (`:98-109`); `POST /sync-low-stock` and `POST /from-recipe/:recipeId` are transactions scoped to context `householdId` (`:160-210`,`:213-297`). `from-recipe` reads global recipe requirements but household pantry and pending list.

E17 — implementation observation (full read)
Locator: `apps/api/src/services/cook.service.ts:1-129`. `cookRecipe` wraps work in `db.transaction` (`:47`); recipe lookup by id only (`:48-55`); requirement rows via join (`:57-78`); pantry rows filtered by household and locked with `.for("update")` (`:80-84`); `planDeductions`; throws on shortage unless `allowPartial` (`:94-97`); updates pantry by row `id` (`:99-107`); inserts `cooking_logs` with `householdId`/`userId` (`:109-119`). Limitations: row updates are keyed by `id` after a household-scoped `FOR UPDATE` select; no explicit household predicate on the update statements (observed, not assessed).

E18 — implementation observation (full reads)
Locators: `apps/api/src/services/matcher.service.ts:1-14` (re-exports shared logic); `packages/shared/src/matching.ts:1-151` — `isSameIngredient` matches by `ingredientId` or case-insensitive trimmed name when id is null (`:39-47`), `getAvailableQuantity` (`:53-72`), `computeRecipeMatch` (`:78-91`), `planDeductions` (`:98-151`).

E19 — implementation observation (full reads)
Locators: `apps/api/src/services/household-cache.ts:1-28` (process-local Map, `TTL_MS = 60_000`, no invalidation API); `apps/api/src/services/recipe-catalog.cache.ts:1-35` (process-local Map, 60 s TTL, `clearCatalogCache`). Limitations: per-process only; multi-instance behavior unverified.

E20 — implementation observation (full reads)
Locators: `apps/api/src/middlewares/error.ts:1-10` (HTTPException responses pass through; other errors `console.error` + generic `INTERNAL_SERVER_ERROR`); `apps/api/src/middlewares/timing.ts:1-19` (`X-Response-Time` header, slow-request log over `SLOW_REQUEST_MS ?? 500`).

E21 — implementation observation (full read)
Locator: `apps/api/src/routes/metrics.route.ts:1-38`. `POST /api/vitals` uses `sessionMiddleware` only (no `requireAuth`), validates a batch of ≤20 metrics (`name`, nonnegative `value`, `rating`, `path` ≤200), derives `userId` from session or literal `"anonymous"` and writes a server log line containing path and user (`:17-37`). Limitations: unauthenticated ingestion path; no persistence or rate limit observed.

E22 — implementation observation (full reads)
Locators: `packages/shared/src/schemas/pantry.ts:1-48`, `recipe.ts:1-71`, `shopping.ts:1-32`, `pagination.ts:1-31`. Zod contracts; decimal bound `99_999_999.99`; `PantryItemAdjustSchema.delta !== 0`; `CookRecipeSchema.allowPartial` default false; `PaginationQuerySchema` `limit` default 20 max 100, `offset` ≥0.

E23 — implementation observation (full reads)
Locators: `apps/web/src/lib/api-client.ts:1-8` (`hc<AppType>(import.meta.env.VITE_API_URL ?? "")`), `auth-client.ts:1-5` (`createAuthClient` with `VITE_API_URL`), `hooks/use-session.ts:1-22` (RPC `GET /api/me`, 401/403 → null), `lib/rum.ts:1-57` (`sendBeacon`/`fetch` to `/api/vitals`), `src/main.tsx:1-32` (`registerSW({ immediate: true })`, `startRum()`, QueryClient staleTime 60 s), `src/router.tsx:1-35` (three lazy routes `/`, `/resep`, `/belanja`), `apps/web/index.html:1-19`. Limitations: page/components that render `customName`/`itemName` not inspected (G7).

E24 — configuration observation (full read)
Locator: `neon.ts:1-27`. `@neon/config/v1`: `preview.realtime: true`, `auth: true`, private bucket `uploads`, non-default branch TTL `7d` for new branches. Limitations: declaration only; deployed Neon project state not accessed or verified.

E25 — configuration observation (full reads)
Locators: `apps/web/vite.config.ts:1-51` (VitePWA `registerType: autoUpdate`, manifest, Workbox precache globs, `navigateFallbackDenylist: [/^\/api\//]`, dev/preview proxy `/api` → `http://localhost:3000`); `apps/web/dist/_headers:1-11` (immutable cache for `/assets/*`, `must-revalidate` for `/index.html` and `/sw.js`). Limitations: `_headers` is a copied build-output config; `docs/PERFORMANCE.md:42,75` states platform activation is still pending.

E26 — configuration observation (full reads)
Locators: `package.json:1-24` (workspaces `apps/*`, `packages/*`; deps `@neon/config`, `@neon/env`, `@fontsource/inter`, `@tanstack/react-virtual`, `web-vitals`; scripts incl. `bun test`), `apps/api/package.json:1-31` (hono ^5.0.3, better-auth ^1.7.30, drizzle-orm ^0.45.4, postgres ^4.3.0, zod ^4.6.7, drizzle-kit), `apps/web/package.json:1-38` (react ^19.3.1, TanStack router/query, vite ^8.4.4, vite-plugin-pwa, workbox-window), `packages/shared/package.json:1-18` (zod ^4.6.7), `apps/api/drizzle.config.ts:1-12` (`DATABASE_URL_UNPOOLED ?? DATABASE_URL ?? ""`). Limitations: no lockfile or dependency tree inspected; versions are manifest declarations.

E27 — implementation observation (full read)
Locator: `apps/api/src/db/seed.ts:1-215`. Idempotent seed of 25 ingredients and 5 recipes in a transaction; recipe `imageUrl` not set by seeder; on direct run clears the catalog cache (`:205-212`). Limitations: seeder process cache clear does not address other running processes (see G6).

E28 — test-source observation, not executed (full reads)
Locators: `apps/api/src/routes/pantry.route.test.ts:1-176` (400 on invalid body; create; household A/B list isolation; pagination; stepper clamp to 0; delta 0 rejected; user B PATCH/adjust/DELETE of A's item → 404), `apps/api/src/services/matcher.service.test.ts:1-204` (unit conversion, name fallback, `computeRecipeMatch`, `planDeductions`), `packages/shared/src/constants/pantry.test.ts:1-42` (conversion factors and rounding), `apps/api/src/test-utils.ts:1-57` (real sign-up via `/api/auth/sign-up/email`, set-cookie extraction, cleanup). Limitations: source only; no test was run and no result is claimed. `apps/api/src/routes/{recipe,shopping}.route.test.ts` exist but were not read.

E29 — configuration observation (template read; values redacted)
Locator: `.env.example:1-12`. Variable names only: `DATABASE_URL`, `DATABASE_URL_UNPOOLED`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `PORT`, `WEB_ORIGIN`. Values are not reproduced; placeholders `[REDACTED:env-example-database-url]`, `[REDACTED:env-example-auth-secret]`, `[REDACTED:env-example-url]`. Limitations: a root `.env.local` exists but was not read (G3).

E30 — implementation observation (full read)
Locator: `packages/shared/src/constants/pantry.ts:1-156`. Category/storage/unit enumerations, `UNIT_GROUPS` conversion factors (mass→gram, volume→ml, count→pcs), `roundQuantity` via `toFixed(2)`, `EXPIRING_SOON_DAYS = 3`.

E31 — search-only inventory (not a full read; derived from E7–E26)
Locator: repo-wide grep over `*.{ts,tsx}` and docs. Env names observed: `SLOW_REQUEST_MS`, `BETTER_AUTH_URL`, `WEB_ORIGIN`, `PORT`, `DATABASE_URL`, `DB_POOL_MAX`, `DATABASE_URL_UNPOOLED`, `VITE_API_URL`. External-host references: Neon CLI/docs (`README.md:25`, `neon.ts:21`), Cloudflare Pages/Vercel/Railway/Fly.io (`docs/ARCHITECTURE.md:266-268`, `docs/PERFORMANCE.md:42`), `sendBeacon`/`fetch` only to same-origin `/api/vitals` (`apps/web/src/lib/rum.ts:24-33`). No `gh`/GitHub CLI, CI workflow, webhook, OAuth redirect, or third-party script reference found. Limitations: negative search result over inspected file types only; not proof of absence repo-wide.

## System outline

- Actors: authenticated household member (`OWNER`/`MEMBER`) whose session resolves to one `householdId` (E9,E10,E13); anonymous browser client able to reach `/health` and `/api/vitals` (E7,E21,E23); operator running migrations/seed with DB credentials (E26,E27); managed Neon PostgreSQL service (E1,E12,E24,E31). No distinct platform-support/admin actor or external identity provider was observed.
- Assets/data: Better-Auth session cookie/token and account credential fields (E9,E13); household membership and `inviteCode` (E9,E13); household pantry rows including `customName`, quantities, expiry (E13,E14); shopping items (E13,E16); cooking logs (E13,E17); global recipe catalog (intentional shared data) (E15,E27); RUM metrics including path and user identifier written to logs (E21,E23); configuration secrets by name only (E29).
- Components: React 19 SPA/PWA with service-worker precache (E23,E25); Vite dev/preview `/api` proxy (E25); Hono API with CORS/compress/timing/error middleware (E7,E20); Better-Auth email/password + cookie cache + signup hook (E9); auth middleware and process-local caches (E10,E19); Drizzle ORM over Neon Postgres (E12,E13); shared Zod contracts and matching logic (E18,E22); Neon service config (E24).
- Important flows and boundary crossings:
  1. Browser → API: Vite proxy `/api` or `VITE_API_URL` origin → Hono routes (E23,E25,E7). Page components that render server data not inspected (G7).
  2. Session crossing: browser cookie → `getSession` → `requireAuth` → 60 s cached `userId→householdId` (E9,E10,E19). Revocation/invalidation trace missing (G6).
  3. Tenant-scoped CRUD: authenticated request → SQL with `householdId` predicate (E14,E16); cross-household tests observed as source only (E28).
  4. Cook flow: `POST /api/recipes/:id/cook` → transaction → `FOR UPDATE` household pantry rows → deductions → cooking log (E15,E17).
  5. Recommendation flow: global cached catalog + household pantry → server-side match computation (E15,E18).
  6. RUM flow: browser `web-vitals` → `POST /api/vitals` (session optional) → server log (E21,E23).
  7. Build/deploy surface: `neon.ts` declarations and `dist/_headers` cache policy (E24,E25); no deployment manifests found (G1).
  8. Migration path: `DATABASE_URL_UNPOOLED` via drizzle-kit (E26); no DB-level policies observed (E13,G11).

## Other supplied material

- Prior models: none supplied. Method results: none supplied. Risk rubric: none supplied. Caller decisions: none supplied beyond the task scope and focus list. Proposed treatments, verification plans, observed checks and approvals: none supplied. All collections above are marked absent rather than assumed.
- The library prompt bodies were read for identity/availability only; reading them is not execution of those prompts.

## Inspection coverage

Discovery scope: bounded file listing via glob over `<project>` root, `apps/api/**`, `apps/web/**`, `packages/shared/**`, docs, `.github/**`, `.env*`; bounded grep over source/docs for env vars and external-service terms. Listing was partial (root glob truncated at 100 results; `dist/` tree not enumerated). Search hits are not full reads. Source revision for all project reads: commit `efd03e5`. Global `inspection-coverage` status: `partial` (known unread portions and discovery limits).

### Files inspected (read extent)

- `README.md` — full (1-43).
- `AGENTS.md` — full (1-90).
- `docs/ARCHITECTURE.md` — full (1-268); `docs/PRD.md` — full (1-89); `docs/DESIGN.md` — full (1-157); `docs/PERFORMANCE.md` — full (1-78).
- `package.json` — full (1-24); `neon.ts` — full (1-27); `.env.example` — full (1-12, values redacted).
- `apps/api/package.json` — full (1-31); `apps/api/drizzle.config.ts` — full (1-12); `apps/api/tsconfig.json` — not read (listed only).
- `apps/api/src/index.ts` — full (1-49); `apps/api/src/env.ts` — full (1-35); `apps/api/src/lib/auth.ts` — full (1-78).
- `apps/api/src/middlewares/auth.ts` — full (1-57); `error.ts` — full (1-10); `timing.ts` — full (1-19).
- `apps/api/src/routes/auth.route.ts` — full (1-17); `pantry.route.ts` — full (1-212); `recipe.route.ts` — full (1-246); `shopping.route.ts` — full (1-297); `metrics.route.ts` — full (1-38).
- `apps/api/src/services/cook.service.ts` — full (1-129); `matcher.service.ts` — full (1-14); `household-cache.ts` — full (1-28); `recipe-catalog.cache.ts` — full (1-35).
- `apps/api/src/db/index.ts` — full (1-39); `db/schema.ts` — full (1-369); `db/seed.ts` — full (1-215).
- `apps/api/src/test-utils.ts` — full (1-57); `routes/pantry.route.test.ts` — full (1-176); `services/matcher.service.test.ts` — full (1-204).
- `packages/shared/package.json` — full (1-18); `src/schemas/pantry.ts` — full (1-48); `recipe.ts` — full (1-71); `shopping.ts` — full (1-32); `pagination.ts` — full (1-31); `src/matching.ts` — full (1-151); `src/constants/pantry.ts` — full (1-156); `src/constants/pantry.test.ts` — full (1-42); `src/index.ts` — not read (listed only).
- `apps/web/package.json` — full (1-38); `apps/web/vite.config.ts` — full (1-51); `apps/web/index.html` — full (1-19); `apps/web/dist/_headers` — full (1-11, specific config file only).
- `apps/web/src/main.tsx` — full (1-32); `router.tsx` — full (1-35); `src/lib/api-client.ts` — full (1-8); `auth-client.ts` — full (1-5); `rum.ts` — full (1-57); `src/hooks/use-session.ts` — full (1-22); `src/styles.css` — not read.
- Library (availability only, no project coverage): `<library>/runbook.md`, `<library>/helpers/evidence-guide.md`, `<library>/helpers/architecture-selector.md` read completely; `<library>/quick/{multi-tenant-saas,web,api,offline-first-sync}.md` read completely (frontmatter `id`, `title`, `last_reviewed: 2026-10-28`, full bodies).

### Files or areas not inspected

- `.env.local` (root) — skipped: secret store; boundary forbids reading values (G3). No values carried.
- `apps/web/dist/**` except `_headers` — excluded: build output; no blanket scan. Binary assets/fonts/WASM bundles not read.
- `apps/api/dist/index.js` — excluded: build output.
- `bun.lock`, `apps/api/drizzle/*.sql`, `apps/api/drizzle/meta/*.json` — skipped: dependency/templated artifacts; only a bounded grep for security-policy keywords was run over the SQL (no matches; see E13/G11).
- `docs/MILESTONES.md` — not read (search hits only); milestone status is low relevance to trust boundaries.
- `apps/api/src/routes/recipe.route.test.ts`, `shopping.route.test.ts`, `apps/api/tsconfig.json`, `apps/web/tsconfig.json`, `tsconfig.base.json`, `packages/shared/src/index.ts`, `packages/shared/tsconfig.json` — not read: bounded focus on routes/auth/schema/tests already covering the requested areas.
- `apps/web/src/routes/*.tsx`, `apps/web/src/components/**`, `apps/web/src/hooks/{use-pantry,use-recipes,use-shopping}.ts`, `apps/web/src/lib/{utils,toast}.ts`, `apps/web/src/styles.css` — not read: bounded focus; UI rendering of user-controlled strings remains unmapped (G7).
- `.github/**` — glob returned no files; no CI/workflow manifests observed. Dockerfiles/compose/deploy manifests — none found by the glob patterns used (G1).
- No prior threat-model run directory was read.

### Unmapped trust boundaries

- UB1 — Invite code → membership enrollment. Basis: unique `inviteCode` (E13:106) and generation on signup (E9:7-9,52), but no inspected route consumes it. Missing trace: any join/accept-invite endpoint creating `household_members` with `MEMBER`. Settled by: reading such a route/service or a caller statement that invites are not yet implemented. (G4)
- UB2 — Membership state → authorization decision across cache and processes. Basis: 60 s process-local user→household cache with no invalidation API (E10,E19), seeder cache clear in a separate process (E27:205-212). Missing trace: revocation/offboarding path and multi-instance deployment topology. Settled by: invalidation code or deployment evidence. (G6)
- UB3 — `OWNER` vs `MEMBER` role authority. Basis: role is stored/typed (E13:122) but `requireAuth` checks membership only (E10); no role-gated endpoint observed. Missing trace: any role-specific authorization check. Settled by: reading such a check or confirmation roles are informational. (G5)
- UB4 — Build/deploy and secret-injection boundary. Basis: `neon.ts` and `_headers` declarations (E24,E25) but no CI/CD or platform config (G1). Missing trace: actual deploy manifest and origin/host configuration. Settled by: providing those files. (G1)
- UB5 — Server data → browser rendering. Basis: `customName`, `itemName`, recipe `steps` originate from Zod-validated input/seed (E13,E22,E27) and reach the SPA (E23), but rendering components were not read. Missing trace: interpreter/rendering handling. Settled by: reading `apps/web/src/routes/*` and `components/*`. (G7)
- UB6 — GitHub CLI / repo tooling. Basis: caller named "GitHub CLI" as an infra focus, but no `gh` reference, workflow, or repo automation was found (E31). Missing trace: caller statement whether `gh` is an agent-side tool outside the system under review. (G9)
- UB7 — Shared recipe catalog → tenant-specific views. Basis: catalog is global and cached (E15,E19); recommendations combine it with household pantry (E15). Observed protective fact: only global tables enter the cache. Unmapped: cross-process staleness after seed (overlaps UB2). Settled by: deployment topology/invalidation evidence. (G6)

## Uncertainties and conflicts

- C1 — `docs/PRD.md:79` (MVP uses browser `localStorage`, no accounts) vs implemented auth + Postgres multi-tenancy (E7,E9,E12,E13). PRD is marked "Draft / Ready for Review" (`docs/PRD.md:7`); implementation is taken as the observed system. Resolution source: E3 vs E7–E14; uncertainty is documentation currency, not a system defect.
- C2 — `docs/ARCHITECTURE.md:24` proposes Better-Auth **or** Lucia and Google OAuth; `apps/api/src/lib/auth.ts:20-22` enables email/password only. No OAuth observed. Source: E2 vs E9.
- C3 — `docs/ARCHITECTURE.md:48,51` names `shop.route.ts` and `cron.service.ts`; actual tree has `shopping.route.ts` and no cron service. Source: E2 vs E16 and file listing.
- C4 — `docs/PERFORMANCE.md:42,75` says `_headers` CDN activation pending, while `apps/web/dist/_headers` exists. Whether a host consumes it is unknown. Source: E5 vs E25.
- C5 — Touch-target guidance differs: `docs/DESIGN.md:113` 32×32 px, `:121` 28px/36px, `:154` 40×40 px, `AGENTS.md:78` 36×36 px. Non-security inconsistency; recorded as supplied doc conflict.
- No conflicting evidence about tenant filtering was observed: implementation and guardrail docs agree (E6,E14,E16,E17).

## Evidence gaps

- G1 — evidence — No CI/CD, Dockerfile/compose, or deploy platform manifest found. Limits: deployment trust boundary, build provenance, secret injection, runtime topology. Smallest help: one deploy config file or a platform settings summary.
- G2 — coverage — Working-tree cleanliness not verifiable under the LFS filter rule; only commit `efd03e5` is fixed. Limits: whether the read files match a clean checkout. Help: caller confirmation or a filter-free inspection path.
- G3 — evidence — `.env.local` present at root but unread by rule. Limits: which secrets are actually configured. Help: variable names only, or a caller statement that `.env.example` is authoritative.
- G4 — topology — Invite-code join flow unmapped (UB1). Limits: how a second member joins a household. Help: route/service that consumes `inviteCode`.
- G5 — evidence — No role-based authorization observed (UB3). Limits: whether `MEMBER` has restricted operations. Help: role-check code or a statement that roles are informational.
- G6 — evidence/topology — Cache invalidation on membership change/revocation and multi-instance behavior unmapped (UB2, UB7). Limits: staleness window consequences. Help: invalidation code and deployment instance count.
- G7 — evidence — Web rendering modules unread (UB5). Limits: handling of user-controlled strings and any client-side sensitive storage. Help: read `apps/web/src/routes/*` and `components/*`.
- G8 — coverage — No runtime verification executed (no build, test, typecheck, or live call); test sources only (E28). Limits: all behavioral claims. Help: caller-authorized test run with captured output.
- G9 — evidence — GitHub CLI / repo automation not evidenced in repo (UB6). Limits: whether agent-side tooling belongs in scope. Help: caller statement.
- G10 — evidence — Database-level enforcement unobserved: no RLS policies/grants in inspected SQL; only application-side `household_id` predicates (E13,E14,E16,E17). Limits: defense against direct DB access or future query omissions. Help: migration/DB configuration evidence.
- G11 — evidence — `app.onError` and `/api/vitals` logging write request-derived path/user data to logs (E20,E21); no log retention/access controls inspected. Limits: disclosure surface. Help: logging/observability configuration.

## Continuation

Batches asked: 0 (default limit 2). Guided questions were not requested; no question labels answered or unanswered. Questioning stopped because evidence collection for the stated quick scope was completed with explicit gaps. No caller extension was requested. Next evidence section: none; this is one complete bounded bundle. To request batch 1, say "I want guided questions" outside the evidence bundle; the default budget is at most five questions per batch and two batches total. This notice does not start a batch or change any stop rule.

## Handoff limits

Evidence discovery only: no threat analysis, no control testing, no independent source verification, no project execution, no network use, and no secret access occurred. Test results, performance measurements and deployment readiness are caller/documentation claims, not verified here. No secure-coding pack or resolver result was supplied, so technology-specific rules remain unverified. The next chosen prompt reads the whole bundle from `SYSTEM_UNDER_REVIEW.md`; no automatic next stage runs.

## Redactions

- `[REDACTED:env-example-database-url]` — placeholder connection string in `.env.example:2`; kind: credential-shaped example value; not reproduced.
- `[REDACTED:env-example-auth-secret]` — example `BETTER_AUTH_SECRET` placeholder in `.env.example:7`; kind: secret-shaped example value; not reproduced.
- `[REDACTED:env-example-url]` — example local URLs in `.env.example:8,11,12`; kind: configuration value; not reproduced.
- `[REDACTED:test-password]` — password literal passed by the test helper at `apps/api/src/test-utils.ts:20`; kind: test-only credential in source; value not reproduced.
- Root `.env.local` was not opened; no value from it is present. No other secret values were encountered in the files read.
