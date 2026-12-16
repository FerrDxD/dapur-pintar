# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary user: the home kitchen / household cook — typically busy, often with hands not fully free (cooking at the stove, standing by an open fridge, walking supermarket aisles). Two confirmed personas:
- Pekerja Sibuk / Anak Kos (20–30 tahun): needs fast, practical recipes from leftover ingredients to spend less.
- Ibu Rumah Tangga / Pengelola Dapur Keluarga (28–45 tahun): needs detailed stock tracking (storage location, minimum threshold, expiry date) to minimize monthly/weekly grocery waste.

Job: track food stock with expiry dates, get automatic recipe recommendations based on ingredients on hand, and automate the shopping list — so nothing is forgotten, wasted, or re-bought.

## Product Purpose

DapurPintar is a pantry & meal-planner assistant that reduces food waste and decision fatigue. It lets users log pantry items with quantities, units, storage locations, minimum thresholds, and expiry dates; matches active pantry stock (qty > 0) against a recipe database and returns match percentages; and one-click converts cooked recipes into stock deductions plus shopping-list additions. Success means less wasted food, fewer "what should I cook" moments, and groceries bought only when truly needed.

## Positioning

The meaningfully different mechanism is the recipe matcher with unit normalization (gram/kg, ml/liter, pcs groups), sorted match percentages (available ÷ total × 100%), a 100%-ready-to-cook filter, atomic "Masak Sekarang" stock deduction inside a database transaction, and one-click pull of low-stock/out-of-stock items into a smart shopping list. A neighboring product would have to copy the unit-conversion engine, the match algorithm, and the cook-and-deduct transaction to match it.

## Operating Context

Used mobile-first while standing by the fridge, at the stove, or shopping; optimized for smartphone (<640px) and extended to desktop (1280px). Designed for glanceability (critical status readable within 2 seconds via semantic color), one-handed thumb-zone reach for frequent actions, zero-friction interaction (quick +/- steppers, icon category picking, auto-sync to shopping list), and forgiving UX (clear feedback with Undo on destructive actions). MVP stores data in browser localStorage so it works offline with no account registration. Phase 2 adds account authentication and real-time sync between household members. Phase 3 adds receipt OCR scanning and AI recipe generation. Phase 4 adds daily expiry push notifications. Target release Q1 2027.

## Capabilities and Constraints

Capabilities:
- Pantry CRUD: name, category (Sayur & Buah, Protein, Karbohidrat, Bumbu & Saus, Susu & Olahan, Lainnya), storage location (Kulkas, Freezer, Rak Dapur), quantity & unit (butir, gram, kg, siung, buah, ikat, ml, liter, sdm, bungkus), minimum stock threshold, optional expiry date.
- Quick stock adjust: +/- buttons directly on each pantry card.
- Real-time search and category/filter on pantry items.
- Early warning: visual indicator when quantity ≤ minimum threshold; expiry badge for items expiring within ≤3 days or already expired.
- Recipe matcher: match % = (available ingredients ÷ total recipe ingredients) × 100%, sorted highest first, filter for 100% ready-to-cook recipes.
- Cook & auto-deduct: pressing "Masak Sekarang" deducts recipe quantities from pantry stock and logs the cook, wrapped in an atomic database transaction.
- Smart shopping list: one-click pull of low-stock/out-of-stock items, add missing recipe ingredients, checklist and manual input.

Constraints:
- Multi-tenant household isolation: every read/write on pantry_items, shopping_items, cooking_logs must filter by the current user's household_id (enforced in Phase 2 cloud auth; localStorage MVP is single-user).
- Quantity precision: DECIMAL(10, 2) in PostgreSQL; floating-point rounding handled in JavaScript (Number(val.toFixed(2))). Never use integer for quantities.
- Atomic cook transaction: cookRecipe reduces pantry stock and writes cooking_logs inside db.transaction.
- Single source of truth for validation: all Zod schemas live in packages/shared/src/schemas and are imported by both api and web; no duplicate frontend schemas.
- End-to-end type safety: Hono RPC client (hc) for API calls; no raw fetch with any. TypeScript strict mode; any and @ts-ignore are banned.
- UI language Indonesian (ramah & natural); code language English.
- Mobile-first responsive; verify at 375px and 1280px. Interactive touch targets ≥36x36px on mobile (stepper +/−), icon buttons need aria-label.
- Optimistic UI: stock +/- and shopping-list checkboxes update instantly (<50 ms) via TanStack Query.
- Accessibility: WCAG AA, minimum 4.5:1 contrast, modal Escape close + focus trap.
- Performance: initial load <1.5 s; client-side recipe calculation <100 ms.
- No hardcoded secrets or database credentials in code.

## Brand Commitments

Name: DapurPintar. UI voice: Indonesian, friendly and natural (ramah & natural). Aesthetic: **Label & Tag** — a kitchen label-and-tag ledger: kraft paper ground, ink text and hairline rules, rubber-stamp state marks, mono tabular figures for quantities (see `DESIGN.md` and `apps/web/src/styles.css` for tokens). Palette: paper #f4efe3, card #fffefa, ink #211d17/#5c544a/#736956; one brand emerald #047857 for actions and cook-ready state; amber #a04e08 for low-stock warning; rose #be123c for expiry ≤3 days and out-of-stock. Font: Inter (400/600/700), numerals in a mono stack with tabular figures. Accessibility standard: WCAG AA. This section replaced the earlier "Clean Organic Modern" slate/white system on 2026-12-16; the superseded description stays in `docs/DESIGN.md` for history.

## Evidence on Hand

- docs/DESIGN.md — design system, color/typography/spacing tokens, component specs, wireframes, micro-interactions, accessibility standards.
- docs/ARCHITECTURE.md — Bun monorepo structure, PostgreSQL/Drizzle schema and ERD, Hono API routes, unit-conversion engine, cook flow flowchart, deployment targets.
- docs/PRD.md — MVP scope, user personas, success metrics, user stories US-01 to US-04, non-functional requirements, release roadmap.
- AGENTS.md — agent operating guidelines and Definition of Done.
No testimonials, case studies, benchmarks, or press exist; future work must not fabricate them.

## Product Principles

1. Glanceability first — critical status (low stock, expiring, cook-ready) readable within 2 seconds through semantic color, no reading required.
2. One-handed, thumb-zone mobile — the most frequent actions (+/−, tab navigation) sit within easy thumb reach.
3. Zero friction — minimize typing via quick steppers, icon-based category picking, and automatic shopping-list sync.
4. Forgiving UX — destructive or bulk actions (e.g., "Masak Sekarang") always come with clear feedback and an Undo option where possible.
5. Type-safe end to end — one Zod source of truth shared by API and frontend, Hono RPC, strict TypeScript.
6. Household data isolation — household_id gates every pantry, shopping, and cook operation.
7. Decimal precision — quantities stored as DECIMAL(10, 2) with deterministic rounding in JavaScript.

## Accessibility & Inclusion

WCAG AA conformance: minimum 4.5:1 contrast for primary text and status badges; touch targets at least 36x36px on mobile (40x40px per DESIGN.md where specified); modals close on Escape and trap focus; every icon button carries a descriptive aria-label.
