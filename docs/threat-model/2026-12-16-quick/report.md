# Quick threat model — DapurPintar

This is a **quick analysis**, not the six-stage deep process. It did **not** run any registered method, deep stage, challenge or change review; it did **not** execute any build, test, typecheck, migration, live call or network request; it did **not** test control effectiveness, produce a risk rating, obtain any caller decision or approval, or claim assurance, compliance or production readiness. All verification below is a proposed, `not_run` plan. The machine-readable envelope is `quick-report.json` (model `dapu-pintar-quick-2026-12-16`, revision `r2`, parent `r1`, status `partial`).

## Inspection coverage

Fresh read-only inspection at project commit `efd03e5` under safe roots `<project>` and `<library>`. The full file ledger is carried in `quick-report.json` (`processed_inputs`, `unprocessed_inputs`, `CV-INSPECTION`, `CV-AUDIT-READ`). Fully read in the earlier evidence run: README, `docs/{ARCHITECTURE,PRD,DESIGN,PERFORMANCE}.md`, `AGENTS.md`, root `package.json`, `neon.ts`, the `.env.example` template (values redacted), the API entry/route/middleware/service/schema/seed/test-helper files, the shared Zod schemas plus matching and constants, two API test sources, the three workspace manifests, Vite config, web entry points, and the specific `apps/web/dist/_headers` config file. **Newly read in this analysis run:** `docs/SECURITY-AUDIT.md` (full 1-141), added as `INV-SEC-AUDIT` and evidence `E-22`–`E-24`.

Not inspected: `.env.local` (secret store, by rule), the rest of `apps/web/dist/**` and `apps/api/dist`, `bun.lock`, the Drizzle SQL/metadata files (keyword grep only), `docs/MILESTONES.md` (search hits), web page/component rendering modules, two route test files, tsconfigs, CI/deploy manifests (none found), and the installed `better-auth` dist source cited by the audit (dependency tree excluded). Discovery was truncated at 100 root results and the build-output tree was not enumerated. Working-tree cleanliness is `not_checked` because LFS clean/process filters are configured; the commit is fixed. Overall coverage status: `partial`. Unmapped crossings remain G1, G4, G5, G6, G7, G9 and G10; G2, G3, G8 and G11 are additional open gaps.

## Scope

Primary lens `quick/multi-tenant-saas`, with bounded secondary lenses `quick/web` and `quick/api`, carried from the selection envelope. STRIDE-style questions were used as **named coverage lenses with null method_ref** — they were not executed as separately registered methods. In scope: how a verified household member's session and membership become authority over household pantry, shopping and cooking-log data; browser request authority and rendered user content; HTTP object identifiers, operation sequencing and the unauthenticated telemetry path. Out of scope: dependency/vendor trees and lockfile, secret values, build output except `_headers`, project execution, deep stages, methods, challenge, and runtime verification. `quick/identity-federation` and other quick families found no matching boundary in the inspected files.

## Major assumptions

- Commit `efd03e5` is the evidence revision; documentation and the security audit are attributed evidence, not runtime observations.
- The security audit is treated as a document claim carrying source-review excerpts. Its dependency claims were **not** independently re-read here and no replay was executed; the local `auth.ts` and `requireAuth` configuration was read directly in the evidence run.
- Architecture identities were carried from the selection envelope; no registry check was performed. `REVIEW_SCOPE` is security, `METHODS` and `PRIVACY_PROFILES` are empty.
- Record counts describe analysis activity, not severity or assurance.

## Most consequential grounded scenarios

**T-001 — Revoked session cookie replay yields household data (`evidenced_weakness`, confidence high).** `auth.ts:23-29` enables a signed Better-Auth cookie cache with `maxAge = 300`, with an explicit comment that `getSession` reads the cookie without a session-table lookup (`E-06`). `requireAuth` calls `getSession` once, rejects only a null session, then injects `householdId` from the cookie-derived `userId` (`E-07`). The security audit confirms that in the installed `better-auth@1.7.30` a cached cookie bypasses `internalAdapter.findSession`, that only the HMAC signature and `expiresAt` are checked, and that `signOut` deletes the DB row and the logging-out browser's cookie but not a copy already held by an attacker (`E-22`). Prerequisite: the attacker must already hold a signed cookie copy (shared browser, log/proxy capture, or prior XSS) — this is not anonymous cookie forgery. Access persists until the cache window closes and can be refreshed while the original `expiresAt` is in the future. This is the most consequential scenario because it combines credential replay with tenant data disclosure across all three lenses. The dependency source was not re-read and no runtime replay was performed; a regression test deleting the session row and replaying the saved cookie against `/api/me` and `/api/pantry` would settle it (GP-G8).

**Protective counterevidence — tenant query isolation (`C-001`, `design_hypothesis` T-002 with low confidence).** Pantry, shopping and cook-log reads and writes are filtered by the context `householdId` (`E-09`, `E-11`, `E-10`), and a cross-household denial test exists as source (`E-18`). These are observed protective implementations, not tested controls, and they argue strongly against the cross-household scenario. No DB-level row-level security was observed (GP-G10) and no runtime test was run (GP-G8), so isolation effectiveness remains a hypothesis. The audit also rejects the related household-cache stale-authorization candidate on the grounds that no path changes membership while a session is live (`E-24`); this is carried counterevidence, not independent verification.

**T-003 — Concurrent/replayed cook requests (`design_hypothesis`, low confidence).** The cook flow wraps work in a transaction with a household-scoped `FOR UPDATE` row lock (`E-10`), which argues against double deduction; the observed updates are keyed by row id without an explicit household predicate and were not concurrency-tested (GP-G8).

**T-004 — Log injection via `/api/vitals` (`design_hypothesis`, low confidence).** The endpoint applies only `sessionMiddleware`, accepts `path` as a length-bounded string, and interpolates it raw into `console.log` (`E-13`). The audit rates this `needs_validation` because no shared log consumer is visible in source (`E-23`); log retention and access were not inspected (GP-G11).

## Proposed outcomes

All treatments are **proposed**, not implemented or approved:

- **TR-001 (T-001):** make revocation authoritative at request time on sensitive routes via an authoritative session read, revocation state bound to the cookie cache, and a shorter cache lifetime. Alternatives trade a per-request lookup latency for stronger revocation; a denylist adds distributed state.
- **TR-002 (T-002):** keep current-tenant authority bound to each object and action, with database-level scoping as defense in depth; alternatives weigh migration complexity against omission risk.
- **TR-003 (T-003):** make the cook commitment point explicit and reject competing attempts before effects commit; serialization costs throughput and needs retry semantics.
- **TR-004 (T-004):** keep unauthenticated telemetry inert in logs and bounded; stricter validation may drop legitimate paths and rate limiting adds state.

No exact resolved secure-coding pack with resolver provenance was supplied, so technology-specific prescriptions are unverified and recorded as open technology gap **GP-G12**. Risks `R-001`–`R-004` are unrated with null rating and null rubric; decision `D-001` proposes that the caller supply and approve a rubric, with null owner and date.

## Next verification

All are `not_run` plans requiring separate caller authorization; none was executed and none authorizes execution.

- **V-001:** in an isolated instance, capture a signed cookie, revoke/delete the session row, replay the cookie against `/api/me` and `/api/pantry` inside and after the 300-second window; pass = 401 and no tenant data, fail = revoked cookie returns victim data, inconclusive = no isolated instance or version mismatch.
- **V-002:** with synthetic accounts of known ownership, compare allowed reads with changed object IDs and cross-household writes; pass = every cell matches policy, fail = any cross-household effect, inconclusive = missing ownership or path observations.
- **V-003:** issue concurrent/replayed cook requests against an isolated sink; pass = invariant holds, fail = duplicate deduction or invalid committed state, inconclusive = no effect/state evidence.
- **V-004:** POST a newline/ANSI payload to `/api/vitals` and inspect the log line and downstream consumer; pass = sanitized and no forged shared line, fail = forged line ingested, inconclusive = no consumer observable.

## Analysis limits

This quick pass did not run deep stages, registered methods, challenge or change review. No build, test, typecheck, live call or network access occurred; no control effectiveness was observed and no risk was rated. The confirmed cookie-cache finding rests on directly observed local configuration plus carried security-audit source-review claims — the dependency source was not re-read and no replay was executed. Invite enrollment (G4), role enforcement (G5), cache invalidation and instance topology (G6), web rendering (G7), deployment config (G1, G9), database-level policy (G10), log handling (G11), secret store (G3), working-tree state (G2) and the secure-coding pack (G12) remain open. Counts here are record counts, not severity or assurance; nothing in this report establishes security, compliance, safety or production readiness.
