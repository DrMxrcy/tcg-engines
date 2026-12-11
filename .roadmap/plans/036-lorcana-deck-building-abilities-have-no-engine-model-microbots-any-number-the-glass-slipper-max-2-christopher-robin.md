---
id: 36
title: Lorcana: deck-building abilities have no engine model (Microbots any number, The Glass Slipper max 2, Christopher Robin - Hunny Sage any ink)
type: bug
version: 0.1.1
status: planned
created: 2026-12-09
---

# 🐛 Plan 36: Lorcana: deck-building abilities have no engine model (Microbots any number, The Glass Slipper max 2, Christopher Robin - Hunny Sage any ink)
> Type: bug · Target: v0.1.1

## 🔍 Symptom & Reproduction
- **Observed:**
- **Expected:**
- **Repro steps:**

## 🩺 Root Cause
- **Culprit:**
- **Why:**

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** <previously green test or adjacent behavior breaks>

## 🛠️ Checklist
- [ ] Step 1: Write a reproduction test
- [ ] Step 2: Apply the fix
- [ ] Step 3: Verify suite is green## 🎯 Target Scope & Boundaries
- **Core objective:** Three printed deck-building rules have no engine model (audit status `missing`): Microbots LIMITLESS APPLICATIONS (any number of copies), The Glass Slipper PERFECT PAIR (at most 2 copies; also the enchanted 208), Christopher Robin - Hunny Sage GATHER THE PARTY (other Hunny characters regardless of ink type). `lorcana-types/src/decks/validate-deck.ts` has no card exceptions. First prove whether this is a real gap for the app (the app reads `maxCopiesInDeck` from its catalog in `src/app/api/decks/legality/route.ts` and others), then model the three rules in the engine's deck validation so any consumer gets them.
- **Out of scope:** changing the app; Mickey Mouse - True Friend (P3 1-10), whose "missing" row is flavour text in the app catalog, not a rule (reported to the app in the evidence note).

## 🏗️ Architectural Blueprint
- **Files to read:** `submodules/lorcana/packages/lorcana/lorcana-types/src/decks/validate-deck.ts`; `submodules/lorcana/packages/lorcana/lorcana-cards/src/cards/006/items/167-microbots.ts`, `007/items/044-the-glass-slipper.ts`, `007/items/208-the-glass-slipper-enchanted.ts`, `013/characters/061-christopher-robin-hunny-sage.ts`; how other copy-limit cards (e.g. "any number" Dalmatian Puppy family) are modelled, if at all.
- **Files to modify:** card definitions (a deck-rule ability) and `validate-deck.ts`. **Schema change**: a public type the app may import; owner signs off on the shape.
- **Evidence:** `.roadmap/notes/2026-12-09-app-audit-refused-moves-and-bug-candidates.md`

## ✅ Acceptance
- **Passes when:** a ruling records, read-only, whether the app's deck legality already enforces each of the three (evidence from app files, no app edits)
- **Passes when:** `validate-deck` accepts 12 Microbots, rejects 3 Glass Slippers (any mix of printings), accepts an off-ink Hunny character only with Christopher Robin - Hunny Sage in the deck, and still enforces 4 copies and 2 inks for everything else
- **Passes when:** a test that fails on `78dab91a0` (and on upstream `6de59de1`) passes after the fix, on branch `fix/lorcana-deck-building-card-rules` cut from upstream main
- **Passes when:** focused `bun test` and `check-types` (engine, cards) are green, and the full card and engine suites on hp show no new failure against the stack baseline (cards: 7 environment-only `generate-legacy-card-map`; engine: 1, the seat-count test of #241)
- **Fails if:** the fix lands without a test that first reproduced the bug through the engine's real move path (not the app's audit)
- **Fails if:** any card outside this item changes behaviour, or a public export the app imports changes shape

## 🚶 Step-by-Step Checklist
- [ ] Step 1: Confirm the gap: failing `validate-deck` tests for the three cards; read-only check of the app's legality path. If the engine already handles them, close as not-a-bug. -> target: lorcana-types tests, ruling
- [ ] Step 2: Census every card printing a deck-building rule (grep printed text: "in your deck", "copies") so the model covers the full list -> target: ruling on this item
- [ ] Step 3: Model deck rules on the card definitions and read them in `validate-deck` -> target: lorcana-types, card files
- [ ] Step 4: Full card + engine suites and check-types on hp; record before/after counts against the baseline -> target: suite run on `fix/lorcana-deck-building-card-rules`
- [ ] Step 5: Cherry-pick (-x) onto a new app stack and write the app handoff note (SHA, suite counts, which audit rows should flip to verified) -> target: `.roadmap/notes/`

## ⚖️ Rulings

- **Ruling (2026-12-10, audit):** Reproduced 2026-12-10 (repro/extra/x2-bug36.test.ts): Microbots (cardCopyLimit no-limit) and The Glass Slipper (limit 2 across printings) are already enforced by validateDeckForFormat; only Christopher Robin - Hunny Sage (other Hunny characters of any ink) is missing. Narrow this item to Hunny Sage.
- **Ruling (2026-12-10, audit):** 2026-12-10: Dalmatian Puppy - Tail Wagger (008/038) "up to 99 copies" is not modelled either (missingImplementation, no deckConstructionRules). Include it with Hunny Sage.
