# Security Policy

## Supported Versions

DapurPintar is pre-1.0 and moves fast. Only the latest commit on
[`main`](https://github.com/FerrDxD/dapur-pintar) receives security fixes.

| Version | Supported |
| :--- | :--- |
| `main` (latest) | ✅ |
| Older commits | ❌ |

If you run a deployed instance, pull the latest commit and re-run
`bun install` to pick up dependency fixes.

## Reporting a Vulnerability

**Please do not report security vulnerabilities through public GitHub issues,
discussions, or pull requests.**

Use GitHub's private vulnerability reporting:

👉 **https://github.com/FerrDxD/dapur-pintar/security/advisories/new**

This keeps the report private between you and the maintainer until a fix ships.

Please include as much of the following as you can:

- A description of the vulnerability and its impact (what data or action is
  exposed, and to whom).
- Steps to reproduce, or a proof-of-concept. A failing integration test is the
  ideal form: this repo runs tests with `bun test`, and integration tests build
  real dummy households against a real database.
- The affected component and repository-relative file/line references.
- Any suggested remediation you have in mind.
- Whether you want to be credited, and how.

### What to expect

| Stage | Target |
| :--- | :--- |
| Acknowledgement of your report | Within 72 hours |
| Initial assessment (confirmed / needs more info / not a vulnerability) | Within 7 days |
| Fix timeline communicated once severity is known | Immediately after assessment |
| Credit in the release notes / advisory | Always, unless you prefer otherwise |

We follow coordinated disclosure: please give us a reasonable window to ship a
fix before any public disclosure. We will keep you informed throughout, and we
are happy to credit you in the advisory.

## Scope

In scope for reports about this repository:

- **API** (`apps/api`): authentication, session handling, tenant isolation
  across households, authorization on any route, injection (SQL, HTML, log),
  password or session-token handling, and anything reachable as an anonymous
  caller.
- **Web app** (`apps/web`): XSS and DOM sinks, service worker scope or cache
  confusion, cross-origin credential handling, and browser-storage leakage.
- **Data lifecycle**: recipes, pantry, shopping, and cooking-log data crossing
  a household boundary.

Out of scope:

- Attacks requiring physical access to a user's unlocked device.
- Social engineering of maintainers or end users.
- Denial of service against the hosted demo database, if any — do not run load
  or stress tests against anything you do not own.
- Vulnerabilities in third-party services we do not control (Neon, GitHub,
  TheMealDB). Please report those to the respective vendor.
- Reports based solely on missing hardening headers with no demonstrated
  boundary violation.

## Security Posture

What this repository already does, so you can calibrate a report:

- **Tenant isolation**: every pantry, shopping, recipe, and cooking-log query
  filters by the authenticated user's `household_id`. Cross-household access
  and mutation are covered by integration tests with two dummy users.
- **Atomic cooking**: the "Masak Sekarang" flow deducts stock and writes the
  cooking log inside a single database transaction with row locks, so a partial
  failure cannot desynchronise stock.
- **Sessions**: HTTP-only cookies issued by Better-Auth, validated
  authoritatively against the sessions table on every request. This closes a
  cookie-cache revocation bypass that was found and fixed during a security
  audit documented in [docs/SECURITY-AUDIT.md](docs/SECURITY-AUDIT.md).
- **Validation**: all request bodies and query params are validated with Zod
  schemas before reaching business logic or the database.
- **Telemetry**: `/api/vitals` accepts only validated metric names and numeric
  values; path strings are constrained to a safe character set so log forging
  is not possible.
- **Secrets**: nothing secret is committed; `.env` and `.env.local` are
  git-ignored and only `.env.example` (with placeholders) is tracked. The
  database connection string lives in the environment only.

A record of the last audit, including what was confirmed, what was rejected,
and what remains under review, is in
[docs/SECURITY-AUDIT.md](docs/SECURITY-AUDIT.md).

## Building Securely

Before you submit a change that touches authentication, tenant isolation,
input handling, or the database layer, please run:

```bash
bun run typecheck
bun run test
```

If you add a hook that can write across a household boundary, add a test with
two dummy households asserting the second one cannot read or modify the first
one's records. That pattern is already used in
`apps/api/src/routes/pantry.route.test.ts` and
`apps/api/src/routes/shopping.route.test.ts`.