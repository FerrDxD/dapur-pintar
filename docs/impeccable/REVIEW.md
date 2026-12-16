# Finish review — Label & Tag redesign

Run: replacement visual world for `apps/web` (mode **Operate**, code-led build).
Source ref at review: `3b78168`. Direction contract: `docs/impeccable/surface-brief.md`.

## Verdict: **ship**

First pass (`disposition: recapture`) — the shipped captures were invalid (one blank,
one mid-boot), so nothing bound. Re-shot in the resolved, populated state
(`docs/impeccable/review/`), the full review returned `fix` with four material
findings, all now resolved and scored by the verdict pass:

| # | Finding | Fix | Score |
| :--- | :--- | :--- | :--- |
| 1 | FORM carried `seed: none (unavailable)` while the roll printed one | brief now carries `27aacd73bb4d368a` | resolved |
| 2 | Toaster dismiss was a raw `✕` unicode glyph | drawn lucide `X` at size-4, 28px hit area | resolved |
| 3 | DESIGN.md out of sync (stamp-low hex, toast reduced-motion, stamp fill) | doc synced to shipped tokens and rules | resolved |
| 4 | Shopping empty sheet had guidance but no action | exactly one action: "Tarik Stok Menipis" | resolved |

## What the review confirmed

- One made system: one card family (punch-hole tag), one accent reserved for
  actions, one shadow language (paper-lift: rest / −2px hover / +1px press),
  one motion grammar (90ms stamp press, 120ms lift, 160ms toast), one type
  voice (Inter 400/600/700; mono stack only for data figures, tabular).
- First-viewport promise delivered at 1440 and 390 with resolved values:
  stamped wordmark header, four ledger cells, inked tab rail, toolbar action.
- No refuse-list items: no kicker/eyebrow, gradient text, decorative glass,
  one-sided bar, costume zero-blur shadow, emoji icon, or filler sparkline.
- Accessibility: Lighthouse mobile 100/100/100 (a11y/best-practices/SEO).

## Named gaps (not passes)

- **Motion is unverified by capture.** No motion recording ships; the press,
  lift, toast and their `prefers-reduced-motion` rest were judged from source
  only. A future pass should record a 2–3 s clip of a stamp press and a toast.
- **Live-interaction feel unreviewed:** hover/press feel, keyboard traversal,
  rendered scrollbar theming, and the auth error-stamp path need a session.
- **Seed re-check:** the impeccable CLI is not on PATH, so the FORM seed line
  rests on the roll record rather than a `--check-seed` run.
- **No raster assets ship**, so the raster-provenance line of FINISH is
  satisfied vacuously: every visual (punch holes, rules, stamp chips, icon
  marks) is drawn in code, and no stand-in photograph is claimed.