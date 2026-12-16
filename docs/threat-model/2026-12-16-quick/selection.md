# Architecture selection (companion to `selection.json`)

This is a selection report, not an executed threat analysis. No quick architecture prompt, registered method, deep stage, challenge or verification was run; no threat, control, treatment, risk rating or decision was created. `analysis_depth` is `quick` and the envelope status is `partial` because material system evidence remains open. The machine-readable envelope is `selection.json`; the evidence bundle is `SYSTEM_UNDER_REVIEW.md`.

## Inspection coverage

Fresh read-only inspection at project commit `efd03e5`; safe roots `<project>` and `<library>`. Fully read: README and `docs/{ARCHITECTURE,PRD,DESIGN,PERFORMANCE}.md`, `AGENTS.md`, root `package.json`, `neon.ts`, the `.env.example` template (values redacted), all API entry/route/middleware/service/schema/seed/test-helper files listed in the bundle, the four `packages/shared` schemas plus matching/constants and one unit-test file, two API test sources, the three workspace manifests, Vite config, web index/main/router/API-client/auth-client/RUM/session-hook, `drizzle.config.ts`, and the specific `apps/web/dist/_headers` config file. Library inspection covered the runbook, evidence guide, architecture selector and the complete bodies of four `quick/` prompts.

Not inspected: `.env.local` (secret store, by rule), the rest of `apps/web/dist/**` and `apps/api/dist`, `bun.lock`, the Drizzle SQL/metadata files (keyword grep only), `docs/MILESTONES.md` (search hits), web page/component rendering modules, two route test files, tsconfigs, and CI/deploy manifests (none found). Discovery listing was truncated at 100 root results and the build-output tree was not enumerated. Working-tree cleanliness is `not_checked` because LFS clean/process filters are configured; the commit is fixed. Coverage status: `partial`. Unmapped crossings are GP-G1, GP-G4, GP-G5, GP-G6, GP-G7 and GP-G9.

## Chosen primary architecture

`quick/multi-tenant-saas` — the only global `architecture-primary` coverage entry (CV-PRIMARY).

Objective: bound how a verified household member's identity and membership become authority over household-scoped pantry, shopping and cooking-log data, including the signup-created `OWNER` membership, the 60-second user-to-household cache and the transactional cook flow.

Rationale, grounded in E-02, E-04, E-06 through E-12 and E-18: the dominant boundary in the evidence is the household tenant crossing, not the number of modules or the popularity of a stack. The API resolves one `householdId` per session, applies that predicate to reads and writes, and records cooking in a transaction that locks household pantry rows. The lifecycle includes invite-code generation, membership creation, a bounded staleness cache and a cooking-history record; invite consumption, role enforcement, revocation and deployment topology are unobserved. Component count, framework choice and the library's deployment suggestions were not used to select it.

Limits: the primary remains defensible but the selection is `partial` because GP-G4, GP-G5, GP-G6, GP-G7, GP-G1 and GP-G10 are open. A deeper pass could refine the choice only with that evidence; this report does not assert tenant isolation is effective, only that it is the dominant boundary to analyze.

## Bounded secondaries in scope

- `quick/web` (CV-SEC-WEB) — browser/PWA surface only: session-bearing requests from the SPA and service worker, user-controlled strings reaching another view, private-response reuse, static-asset precache and `/api` navigation denylist. Boundaries: `B-BROWSER-API`, entry points `EP-SW`/`EP-VITALS`. Adds value distinct from tenant predicates because a passing SQL filter says nothing about browser rendering or cache recipients. Excludes server storage and tenant administration. Evidence E-05, E-13–E-16. Effort: one focused pass.
- `quick/api` (CV-SEC-API) — HTTP surface only: object identifiers on `/:id` operations, the cook state transition under the transaction, and the session-optional `POST /api/vitals` ingestion path. Boundaries: `B-API-ENDPOINTS` and shared `B-TENANT-DB`. Adds value distinct from the primary because object/action authority and operation sequencing are not established by a tenant read check. Excludes OAuth, gateway, callback and SSRF analysis: no callback destination or external API consumption was evidenced. Evidence E-05, E-09, E-10, E-11, E-13, E-14, E-17. Effort: one pass per endpoint family.

Both contributions are retained in `architecture_ids`; primary/secondary status lives only in Coverage. Boundaries are never counted twice merely because two lenses describe one crossing. `B-DEPLOY` has `owner_architecture: null` with open identity gaps GP-G1 and GP-G9 rather than an invented owner.

## Availability

Availability was established only from files actually read (E-20, CV-AVAIL-*): `quick/multi-tenant-saas`, `quick/web`, `quick/api` and `quick/offline-first-sync` each have matching frontmatter (`id`, `title`, `last_reviewed: 2026-10-28`) and a complete inspected body, so each is available within the observed scope. No registry or catalog check was performed, so no broader availability or method-fidelity claim is made; these prompts did not run.

## Excluded families and smallest next evidence item

`quick/offline-first-sync` was inspected and excluded: the PWA precaches static assets and denies `/api/` from navigation fallback, but no local replica, queued mutation, conflict resolution or sync endpoint was evidenced. `quick/identity-federation`, microservices, event-driven, serverless, data-platform, payments, agentic-ai and similar families add no distinct evidenced boundary in the files read; their bodies were not inspected, so no availability claim is made for them.

Smallest useful next evidence item: the route or service that consumes `household.invite_code` and creates a `household_members` row (GP-G4), together with any role-check code (GP-G5). That single trace would resolve the largest unresolved part of the primary's boundary; deploy manifests (GP-G1) and the web rendering modules (GP-G7) are the next bounded additions.

## Effort and omissions

A quick baseline needs one pass over the household identity-to-query path, one browser-origin pass and one endpoint/operation pass using the existing bundle. A bounded deeper follow-up would add isolated checks per crossing after GP-G1, GP-G4, GP-G5, GP-G6 and GP-G7 are closed; effort is expressed as passes per crossing, not a duration guarantee. Omissions: no runtime test or build, no control-effectiveness observation, no code-level secure-coding pack with resolver provenance, no risk rubric and no treatment or verification records. No caller decision or approval follows from this recommendation.
