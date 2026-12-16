---
name: DapurPintar — Label & Tag
description: Kitchen label-and-tag ledger for pantry stock, recipe matching, and shopping — kraft paper ground, ink text, hairline rules, rubber-stamp state marks, mono figures, one emerald accent for actions.
colors:
  paper: "#f4efe3"
  paper-raised: "#fbf8f0"
  card: "#fffefa"
  ink: "#211d17"
  ink-2: "#5c544a"
  ink-3: "#736956"
  rule: "#e2d8c3"
  rule-strong: "#c8b998"
  accent: "#047857"
  accent-hover: "#065f46"
  accent-soft: "#e6f1ea"
  stamp-low: "#a04e08"
  stamp-low-soft: "#fbeedb"
  stamp-exp: "#be123c"
  stamp-exp-soft: "#fbe3e8"
typography:
  display:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.875rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.025em"
  title:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 700
    lineHeight: 1.4
    letterSpacing: "-0.025em"
  body:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "0em"
  label:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: 1.5
    letterSpacing: "0.08em"
  figure:
    fontFamily: "ui-monospace, SF Mono, SFMono-Regular, Menlo, Consolas, Liberation Mono, monospace"
    fontSize: "1.25rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.01em"
rounded:
  micro: "4px"
  chip: "6px"
  control: "8px"
  field: "12px"
  card: "14px"
  pill: "999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "24px"
components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.paper-raised}"
    typography: "{typography.body}"
    rounded: "{rounded.field}"
    padding: "10px 16px"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.accent-hover}"
  button-secondary:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.field}"
    padding: "10px 16px"
    height: "44px"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.ink-2}"
    typography: "{typography.body}"
    rounded: "{rounded.field}"
    padding: "10px 16px"
    height: "44px"
  button-icon:
    backgroundColor: "transparent"
    textColor: "{colors.ink-3}"
    rounded: "{rounded.control}"
    padding: "0px"
    size: "36px"
  input-field:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.field}"
    padding: "10px 12px"
  tag-card:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.card}"
    padding: "16px 16px 16px 24px"
  stamp-chip:
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.micro}"
    padding: "2px 7px"
  stamp-chip-low:
    textColor: "{colors.stamp-low}"
    typography: "{typography.label}"
    rounded: "{rounded.micro}"
    padding: "2px 7px"
  stamp-chip-exp:
    textColor: "{colors.stamp-exp}"
    typography: "{typography.label}"
    rounded: "{rounded.micro}"
    padding: "2px 7px"
  stamp-chip-ready:
    textColor: "{colors.accent}"
    typography: "{typography.label}"
    rounded: "{rounded.micro}"
    padding: "2px 7px"
  ledger-cell:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.card}"
    padding: "12px 16px"
  tab-active:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.paper-raised}"
    typography: "{typography.body}"
    rounded: "{rounded.field}"
    padding: "8px"
    height: "44px"
  modal-slip:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.card}"
    padding: "24px 16px 16px"
  toast-note:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.card}"
    padding: "12px 16px"
  empty-sheet:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink-2}"
    typography: "{typography.body}"
    rounded: "{rounded.card}"
    padding: "56px 24px"
---

# Design System: DapurPintar — "Label & Tag"

## Overview

**Creative North Star: "The Kitchen Label-and-Tag Ledger"**

DapurPintar's interface is a kitchen ledger made of paper. Every ingredient is a kraft tag with a punched hole hanging on a ruled sheet; quantities and dates are stamped mono digits; status is a rubber-stamp mark — never a colored chip — and the only saturated color in the app is one brand emerald, reserved for actions. The thesis is operational, not decorative: a cook standing at an open fridge, one-handed and in a hurry, scans a wall of tags and reads state (stok menipis, kedaluwarsa, siap masak) from ink color and stamp form in under two seconds. Warm kraft paper for the ground, ink for the type, hairlines for the structure; depth comes from a single paper-lift shadow with an offset, never from stacked halos.

This is a replacement world, not an extension. The previous system — "Clean Organic Modern", documented in `docs/DESIGN.md` (slate-50 canvas `#f8fafc`, white cards, emerald-600 `#059669` / rose-600 / amber-600 status chips, `rounded-2xl` cards, colored pill badges) — was removed wholesale from the shipped code. Evidence: `apps/web/src/styles.css` defines only the Label & Tag tokens in its `@theme` block, and a grep of `apps/web/src` finds no `slate-*`, `emerald-600`, `rose-600`, or `amber-600` utility anywhere; every surface formerly carrying those utilities now carries the paper/ink/rule/stamp tokens instead. `docs/DESIGN.md` is left in place as a historical record of the replaced world; this file is the current system of record. (PRODUCT.md's brand paragraph still describes the old palette — it is product text outside this system's boundary and was not edited.)

**Key Characteristics:**

- Kraft paper ground (`paper`) with raised paper and card stock tones; no pure #fff surfaces except the tag card itself.
- Ink text (`ink`, `ink-2`, `ink-3`) on hairline rules (`rule`, `rule-strong`); structure is drawn, not shadowed.
- Every card is a tag: punched hole, paper-lift shadow, one left gutter for the hole.
- Status is a rubber-stamp chip: squared cut, uppercase 11px/700, one ink color, 90ms stamp-in press.
- All quantities, percentages, counts, and dates are mono with tabular figures.
- One accent (emerald) for actions only: primary buttons, the active tab block, cook-ready marks, focus rings.
- No photography and no illustrations ship; icons are lucide line icons in one stroke weight, and empty states use drawn icons, never emoji.
- Flat at rest; a card lifts 2px on hover, settles 1px on press, and the stamp presses in 90ms — all motion rests under `prefers-reduced-motion`.

## Colors

A warm kraft-paper palette: three paper tones, three ink tones, two rule tones, one brand emerald for actions, and two stamp inks for state. Saturation is spent on state and action, never on chrome.

### Primary

- **Brand Emerald** (#047857): the single accent. Primary buttons, the active tab block in the rail, the 100% "siap masak" match mark and cook-ready CTA, check icons for available ingredients, step numbers, checkboxes, focus rings, text caret, and the PWA `theme_color`. Hover deepens to **Brand Emerald Deep** (#065f46), which also borders solid accent surfaces so the stamped edge stays crisp. Its soft wash (#e6f1ea) is defined in the token set for tinted accent grounds.

### Secondary

- **Low-Stock Amber Ink** (#a04e08): the "Stok menipis" stamp, the "Hampir Habis" ledger figure and icon, and partial-match (60–99%) chips. Soft wash #fbeedb.
- **Expiry Rose Ink** (#be123c): out-of-stock and expiry stamps ("Habis", "Kedaluwarsa", "Segera kedaluwarsa"), error text and error borders, the danger button, missing-ingredient marks, and delete hover. Soft wash #fbe3e8.

### Neutral

- **Kraft Paper** (#f4efe3): the app ground — body background, modal backdrop tint base, punched-hole fill.
- **Raised Paper** (#fbf8f0): hover grounds for ghost/icon buttons, skeleton fill, and the text color on solid accent surfaces (so labels invert to paper, not white).
- **Tag Card Stock** (#fffefa): the card surface — every tag card, ledger cell, tab rail, input, toast, and modal slip.
- **Ink Black** (#211d17): primary text, selection background (selection text inverts to raised paper).
- **Ink 2** (#5c544a): secondary text — metadata rows, unit labels, inactive tabs.
- **Ink 3** (#736956): muted text — micro labels, placeholders, icons at rest. Darkened to this value so 11–12px text clears 4.5:1 on both paper and card grounds.
- **Hairline Rule** (#e2d8c3) / **Strong Rule** (#c8b998): card and sheet borders, dividers, tab-rail borders, dashed empty-sheet outlines, scrollbar thumbs.

### Named Rules

**The One Accent Rule.** Emerald appears on actions only — the primary button, the active tab, the cook-ready mark, focus rings. It never colors a background, a status, or a decoration. Its rarity is what makes the stamp inks read.

**The Stamp Rule.** Status is a rubber-stamp mark, never a filled colored chip. Stamps carry a 1px border in their own ink, a 4px squared cut, and uppercase type; the ink color carries the meaning, and the fill is a soft wash of that same ink (stamp-low-soft / stamp-exp-soft / accent-soft), never a second hue.

## Typography

**Display / Body / UI Font:** Inter (self-hosted, weights 400/600/700 only, via `@fontsource/inter`), with `ui-sans-serif, system-ui, sans-serif` fallback.
**Figure Font:** the platform mono stack (`ui-monospace, SF Mono, SFMono-Regular, Menlo, Consolas, Liberation Mono, monospace`) with tabular figures.

**Character:** Inter is the only voice; weights do the hierarchy (400 body, 600 control, 700 title), tracking tightens at display sizes. The mono stack is the second voice and appears only on numbers — it is what makes quantities feel stamped rather than typed.

### Hierarchy

- **Display** (700, 30px/1.2, −0.025em): the wordmark "DapurPintar" on the auth gate.
- **Wordmark** (700, 18px/1.2, tight): the header brand mark, paired with the emerald chef-hat icon mark.
- **Modal / Section Title** (700, 18px/1.2, tight): modal slip titles (`text-lg`).
- **Card Title** (700, 16px/1.4, tight): ingredient and recipe names inside tag cards.
- **Body** (400, 14px/1.5): all running text — rows, steps, hints, errors.
- **Label** (600, 12px/1.5, +0.08em, uppercase): field labels, section labels.
- **Micro Label** (600, 11px/1.5, +0.08em, uppercase): ledger-cell labels.
- **Stamp** (700, 11px/1.5, +0.06em, uppercase): stamp chips only.
- **Figure** (mono, tabular-nums, −0.01em): quantities at 11–14px and ledger figures at 24px (700); category chips, match percentages, counts, step numbers.

### Named Rules

**The Mono Figure Rule.** Every number a cook acts on — quantity, unit count, match percentage, expiry date, ledger count, step number — is set in mono with tabular figures. Prose stays Inter. If it is a quantity, it is stamped.

## Layout

Mobile-first, one container: `max-w-6xl`, `px-4` on mobile widening to `px-6` at `md`. The app frame is pure chrome painted immediately: a sticky 56px header (hairline bottom rule, paper at 95% with a light backdrop), four ledger cells, and the tab rail. The frame paints before data arrives — skeletons pulse in raised paper so LCP never waits on the network.

- **Ledger cells:** `grid-cols-2` on mobile, `md:grid-cols-4`; `gap-3` widening to `gap-4`. Each cell is a tag card: micro label + icon on top, mono figure below, hairline separation implied by whitespace — no gradient tiles.
- **Tab rail:** a 3-column ruled ledger (`gap-1`, card stock, `p-1`); the active tab is a solid emerald block with a paper-raised label; inactive tabs are ink-2 with a raised-paper hover. Every tab keeps a 44px minimum height.
- **Content grids:** 1 column on mobile, `sm:2`, `lg:3`, `xl:4` for pantry cards; recipes run `lg:3`. Cards share one row rhythm (`gap-4`).
- **Toolbar rows:** search + filter + primary action stack column-wise on mobile and sit in one row from `sm`.
- **Spacing rhythm:** a 4px base (4/8/12/16/24); card internals use 12–16px; grid gutters 16px.
- **Equal edges:** cards, cells, and sheets all inset their content by the same 16px; the tag card reserves 24px on the left for the punched hole.

### Named Rules

**The One Card Family Rule.** Every surface — pantry card, recipe card, ledger cell, tab rail, input, toast, modal slip, stat cell — is the same tag: card stock, hairline `rule` border, 14px radius, the same paper-lift shadow at rest. There is exactly one card in this system.

## Elevation & Depth

A hybrid system: tonal layering does the resting work (paper ground, raised paper, card stock — three warm tones, no shadow between them), and a single shadow vocabulary handles interaction. Every shadow is a paper-lift: a 1–2px offset hairline in ink at 4–8% plus one soft blurred layer, always offset, never a zero-offset halo. Cards are flat at rest and lift only in response to pointer or state.

### Shadow Vocabulary

- **Tag rest** (`box-shadow: 1px 1px 0 rgba(33,29,23,0.04), 3px 5px 12px -6px rgba(33,29,23,0.18)`): every tag card at rest.
- **Paper lift — hover** (`transform: translateY(-2px)` with `1px 1px 0 rgba(33,29,23,0.05), 5px 10px 18px -8px rgba(33,29,23,0.28)`, border to `rule-strong`, transition 120ms ease-out): tags, buttons, rows under the pointer.
- **Press — active** (`transform: translateY(1px)`): the card or button settles onto the sheet on press.
- **Slip** (`2px 2px 0 rgba(33,29,23,0.05), 10px 18px 36px -14px rgba(33,29,23,0.35)`): the modal slip and the auth card — one step above the tag.
- **Accent mark** (`2px 2px 0 rgba(33,29,23,0.08), 6px 10px 20px -8px rgba(4,120,87,0.45)`): the emerald icon mark on the auth gate.
- **Backdrop** (`rgba(33,29,23,0.4)` over paper, `backdrop-blur: 2px`): the modal veil.

### Motion Grammar

- **Stamp press** (`stamp-in`, 90ms ease-out, `scale(0.94)` → `1`, opacity 0.55 → 1): the status stamp re-inks for a beat whenever a card's state changes (adjust, cook, tick). Used only where state changes.
- **Toast slide** (`toast-in`, 160ms ease-out, `translateY(14px)` → `0`): a stamped note slides onto the sheet from below.
- **State transitions**: 120ms ease-out on transform, shadow, and border-color for lifts and presses.
- **Reduced motion**: under `prefers-reduced-motion: reduce` the stamp press, card lifts, button presses AND the toast slide-in rest completely - no transform, no transition, no animation. Any new motion added to the system joins that block.

### Named Rules

**The Paper-Lift Rule.** A shadow is always an offset hairline plus one soft blurred layer, never a centered halo. Rest is flat; lift is a 2px response to the pointer; press is a 1px settle. If it doesn't move, it doesn't shadow.

## Shapes

The form language is stationery: squared tags, punched holes, hairline rules, and one stamped ink per state. The radius scale is deliberately tight — micro marks at 4px, controls at 8–12px, cards and slips at 14px, and 999px reserved for the punched-hole circles and the pill scrollbar thumb. Static sheets (error panels, empty sheets) and skeleton placeholders sit at 16px — non-interactive containers, not part of the card family. There are no clipped corners, no gradients, no glass, and no illustrative silhouettes; the only recurring geometry is the circle (punch hole, icon mark) and the rectangle (tag, stamp, rule).

### Named Rules

**The Punch-Hole Rule.** A tag or slip is marked by its punched holes: 8px paper-colored circles ringed by a hairline `rule`, inset along the top edge (one on cards via `.tag::before`, three on modal slips and the auth card). The 999px pill belongs to punched marks and the scrollbar thumb — nowhere else.

## Components

### Buttons

Four variants, one shape: `rounded-xl` (12px), min-height 44px (`min-h-11`), semibold 14px, `lift press` motion, focus-visible ring 2px accent at 2px offset, disabled at 50% opacity with pointer-events off.

- **Primary**: solid emerald (#047857) ground, raised-paper label, border in accent-hover; hover fills accent-hover. The single loud element per screen — "Tambah Bahan", "Masak Sekarang", form submits. Loading is a 16px spinner (Loader2) ahead of the label; the button disables while pending.
- **Secondary**: card-stock ground, ink label, `rule-strong` border; hover moves the border to ink-3 and the ground to raised paper. Paired actions ("Batal", "Tetap Masak", "Reset Filter", "Lihat Semua Resep").
- **Ghost**: transparent ground, ink-2 label; hover fills raised paper and darkens to ink. Quiet list actions ("Hapus Selesai").
- **Danger**: solid expiry rose (#be123c), raised-paper label; hover dims 5%. Reserved for destructive confirmation.
- **Icon** (36px, `rounded-lg`): ink-3 glyph on raised-paper hover; always `aria-label`ed in Indonesian ("Edit Telur Ayam", "Hapus Telur Ayam", "Tutup dialog", "Keluar dari akun").

### Stamp Chips

The state vocabulary: squared cut (4px), 1px border in the chip's own ink, soft wash of its own ink, 11px/700 uppercase at 0.06em, 2px/7px padding, `gap-4` with its icon when present. Three inks: **low-stock amber** (#a04e08) for "Stok Menipis", **expiry rose** (#be123c) for "Habis" / "Kedaluwarsa" / "Segera Kedaluwarsa", **brand emerald** (#047857) for the 100% "siap masak" match mark. On state change the chip re-inks with the 90ms `stamp-press`. On the auth gate the same stamp form carries the error message — soft wash ground, 40% ink border, centered.

### Tag Cards (PantryItemCard / RecipeMatchCard)

One ingredient or recipe = one kraft tag. Card stock, 1px `rule` border, 14px radius, paper-lift rest shadow, `lift` hover (−2px, border to `rule-strong`), a punched hole at top-left (hence the 24px left gutter). Interior: category or match chip (mono, 6px radius, `rule` border, paper ground) top-left; icon buttons top-right; bold 16px title; 12px metadata rows with lucide glyphs (location, time, difficulty, expiry); stamp row; a hairline-`rule` footer carrying the mono quantity (24px/700, ink — rose when out of stock) and the ± steppers. Steppers are 36px `rounded-lg` card-stock buttons with a `rule-strong` border; minus disables at zero stock; both carry per-item `aria-label`s. An out-of-stock tag rests at 70% opacity.

### Modal Slip

A paper slip: the tag treatment at one step more lift, `max-h-[92dvh]`, bottom-sheet on mobile (`items-end`, top corners rounded) centering to `sm:max-w-lg` from `sm`. Three punch holes along the top edge; header with bold 18px title, hairline bottom rule, and a 36px icon close button ("Tutup dialog"); scrollable body at 16px insets; optional footer with hairline top rule holding the stamped actions. Behavior: opens focusing the first focusable, Escape closes, Tab cycles trapped inside, backdrop click closes, body scroll locks while open, focus returns to the opener on close.

### Toast

A stamped note slid onto the sheet from below (160ms `toast-in`), fixed bottom-center, `max-w-md`, tag shape, `aria-live="polite"`. Message in 14px ink; optional action in bold 12px uppercase accent that hovers to accent-hover (the "Urungkan" undo on delete); a drawn lucide X at size-4 in ink-3 as the close ("Tutup notifikasi"). Stacks with 8px gaps.

### Ledger Stat Cell

Four cells — Total Bahan (ink), Hampir Habis (amber), Segera Exp (rose), Siap Masak (emerald) — each a tag card with an 11px uppercase micro label and lucide icon on top and a 24px mono figure below, tinted by its own state ink. Loading replaces the figure with a raised-paper pulse. Two columns on mobile, four from `md`.

### Tab Rail

A ruled 3-column rail on card stock (`gap-1`, `p-1`, 14px container): Stok Dapur / Ide Masakan / Belanja, each with a lucide glyph and a mono count badge when non-zero. The active tab is a solid emerald block (raised-paper label); inactive tabs are ink-2 and hover to raised paper. `aria-current="page"` marks the active tab; every tab is 44px minimum.

### Empty Sheet

A stamped blank sheet: dashed `rule-strong` border on card stock, 56px vertical padding, a 40px lucide line icon in ink-3 (PackageOpen, ChefHat, or ShoppingCart), a bold 16px headline, one 14px ink-2 line of guidance, and exactly one action — primary when the sheet is empty ("Tambah Bahan Pertama"), secondary when it is a filtered no-match ("Reset Filter", "Lihat Semua Resep"). Never an emoji, never an illustration.

### Accessibility & State Grammar

- **Focus**: one global `:focus-visible` treatment — 2px solid accent, 2px offset — on every interactive element; inputs switch `outline` color instead of inventing rings (error fields outline in rose).
- **Error**: fields carry `aria-invalid`, a rose border, and a 12px rose message; failed loads offer an inline underlined "Coba lagi" retry; failed auth renders the error as a centered rose stamp with `role="alert"`.
- **Disabled**: 50% (buttons) or 40% (steppers) opacity, pointer-events off; the minus stepper disables at zero stock.
- **Loading**: 16px spinner inside the button, or raised-paper pulse skeletons in the grid — the frame itself paints immediately, never a blank screen.
- **Touch**: every stepper, icon button, tab, and checkbox target is ≥36px (44px for buttons and tabs); the shopping checkbox target is 40px.
- **Icons**: lucide-react, one stroke weight, `aria-hidden` with adjacent text or an explicit `aria-label`; no emoji anywhere.
- **Contrast**: ink/ink-2/ink-3, accent, and stamp inks were contrast-checked on paper, raised paper, and card grounds; ink-3 was darkened to #736956 so 11–12px text clears 4.5:1 on both paper and card. Lighthouse mobile Accessibility scores 100.
- **Browser surfaces are themed**: selection (ink ground, raised-paper text), caret (accent), link underline offset (3px), thin scrollbars (`rule-strong` thumb, pill), `color-scheme: light`.

### Named Rules

**The Undo-on-the-Note Rule.** Destructive actions answer with a toast that carries an Undo action ("Urungkan") — deletion is never silent and never confirm-dialoged.

## Do's and Don'ts

### Do:

- **Do** build every surface as the one tag family: card stock, 1px `rule` border, 14px radius, the paper-lift rest shadow, punched-hole gutter.
- **Do** reserve emerald for action: primary buttons, the active tab, the cook-ready mark, focus rings.
- **Do** set every quantity, percentage, count, and date in mono tabular figures.
- **Do** express status as a stamp chip — squared 4px cut, uppercase 11px/700, one ink color — and let it re-ink with the 90ms press on state change.
- **Do** keep the motion grammar: 120ms lifts, 1px press settle, 90ms stamp press, 160ms toast slide, and add any new motion to the `prefers-reduced-motion` block.
- **Do** theme the browser surfaces (selection, caret, focus ring, scrollbars) and use lucide line icons with `aria-label` on every icon button.
- **Do** write UI copy in friendly Indonesian and keep touch targets ≥36px (44px for buttons, tabs, and the shopping checkbox).

### Don't:

- **Don't** use filled colored status chips, pastel tints, or pill badges — state is a stamp, never a chip.
- **Don't** reintroduce the replaced world's tokens: slate canvas, white cards as a second family, emerald-600/rose-600/amber-600 utilities, or `rounded-2xl` on interactive cards.
- **Don't** use centered/zero-offset halos, stacked glows, glass, or gradients — the only shadow is the offset paper-lift.
- **Don't** set numbers in Inter, use photos or illustrations, or reach for emoji in empty or error states.
- **Don't** spend the accent on decoration — if emerald appears on something that isn't an action, the screen is wrong.
- **Don't** ship a second radius scale beyond micro marks (4–6px), controls (8–12px), the card family (14px), and punched pills (999px).
