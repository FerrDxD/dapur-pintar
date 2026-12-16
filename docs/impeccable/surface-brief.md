# Surface brief — apps/web (DapurPintar)

Scope: the whole SPA (auth gate, Stok Dapur, Ide Masakan, Daftar Belanja, modals, toasts).
Visitor mode: **Operate** — a household member completes tasks standing in a kitchen or a
supermarket aisle, usually one-handed, in a hurry.

Audience: Indonesian household cooks (busy workers and homemakers). Job: record stock, see what
can be cooked now, and buy only what is missing. Constraints: mobile-first, WCAG AA, PWA,
Indonesian UI copy, existing API/shared contracts unchanged.

## Direction contract

THESIS: the app is a **kitchen label-and-tag ledger** — every ingredient is a kraft tag hanging on
a line, quantities are stamped mono digits, and status is a rubber-stamp mark, not a colored chip.
It refuses the category default (rounded pastel cards with a green pill "Tambah Bahan" and a
metric-tile dashboard scaffold) in favor of paper ground, ink rules, and stamped state.

OWN-WORLD: warm kraft paper ground (`--paper`) with ink-black text and hairline rules; every card
is a tag with a punched hole; quantities and dates are set in mono with tabular figures; status
marks (STOK MENIPIS / KEDALUWARSA / SIAP MASAK) are stamp chips in ink colors emerald-700,
amber-700, rose-700; one accent color (brand emerald) used for actions only. No gradients, no
glass, no offset costume shadows apart from a paper-lift shadow with offset + blur.

STORY: the user sees their stock as an inventory of tags they can stamp and move; cooking
presses a stamp that deducts stock and the numbers change with a 90 ms press; the shopping list
is a ruled sheet they tick off.

FIRST VIEWPORT: kraft app frame; the header is a stamped wordmark with a punch-hole rule; four
ledger cells (Total Bahan / Hampir Habis / Segera Exp / Siap Masak) with mono figures and
hairline rules, no gradient tiles; one tab rail as an ink ledger rail; the primary action
(+ Tambah Bahan) sits bottom-right of the search row on desktop and above the grid on mobile,
stamped solid in emerald.

FORM: grounded direction #5 of the parent's seven-candidate list (assigned by the roll).
seed: 27aacd73bb4d368a (printed by the roll; recorded in `docs/impeccable/questions/roll.json`).

FINISH: "unreviewed and undocumented is unfinished; this build ends with the finish review, the
verdict, DESIGN.md, and every shipping raster carrying its provenance".

## Signature interaction

The stamp press: every quick +/- adjust, cook execution, and shopping tick answers with a 90 ms
scale-down-and-settle plus an ink spread on the affected tag, and the status mark re-inks. One
authored moment, used only where state changes; reduced motion rests it.

## Unresolved

Real food/recipe photography: none in the repository. The app is text and numbers, so the world
carries on paper, rules, stamps, and drawn icons (lucide) — no stand-in photographs are used and
none are claimed.