---
id: 36
title: Lorcana: deck-building abilities have no engine model (Microbots any number, The Glass Slipper max 2, Christopher Robin - Hunny Sage any ink)
type: bug
version: 0.1.1
status: done
created: 2026-12-09
---

# 🐛 Plan 36: Lorcana: deck-building abilities have no engine model (Microbots any number, The Glass Slipper max 2, Christopher Robin - Hunny Sage any ink)
> Type: bug · Target: v0.1.1

## 🔍 Symptom & Reproduction
- **Observed:** Christopher Robin - Hunny Sage's GATHER THE PARTY ("You can have other Hunny characters in your deck regardless of ink type") is not modelled, so engine deck validation rejects an off-ink Hunny deck.
- **Expected:** CR 1.2.1: card text supersedes the deck rule in CR 1.10.1.1 (max two ink types) for other Hunny characters.
- **Repro steps:** Audit `repro/extra/x2-bug36.test.ts`; `013/characters/061-christopher-robin-hunny-sage.test.ts`.

## 🩺 Root Cause
- **Culprit:** Card data `013/characters/061-christopher-robin-hunny-sage.ts` lacked deckConstructionRules.
- **Why:** The validator already supports "ignore-ink-types"; the card never declared it.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-11 audit-suite repro on stack a95906d9b: BUG-36 repro(s) reported FIXED, 0 regression; after pruning known failures 196 pass / 41 known-fail (open items only) / 0 regression
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-11 BUG-36: regression test failed on upstream 6de59de1 and passes on the fix branch (plan step 1 and fix-step evidence); also passes on the stack (361cdb51d)
- **Fails if:** a deck without Christopher Robin may exceed two inks, or a previously green test fails

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: Hunny Sage tests on 6de59de1: 6 pass 1 fail (off-ink Hunny deck rejected); Microbots, Glass Slipper x2, Tail Wagger already pass (2026-12-11)
- [x] Step 2: Apply the fix
  > evidence: fix/lorcana-deck-building-card-rules 9f1c62ff0: 5 deck-rule card files 14 pass; lorcana-types decks 43 pass; audit x2 4 pass; tsc cards 0; vp fmt --check 0; review: parent self-review (data-only change) (2026-12-11)
- [x] Step 3: Verify suite is green## 🎯 Target Scope & Boundaries
  > evidence: hp on 6de59de1+fix: engine 1371 pass / 2 fail, cards 10545 / 36 vs upstream 1371/2, 10537/36: 0 new failures (2026-12-11)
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
- [x] Step 1: Confirm the gap: failing `validate-deck` tests for the three cards; read-only check of the app's legality path. If the engine already handles them, close as not-a-bug. -> target: lorcana-types tests, ruling
  > evidence: audit-suite repro x2-bug36 on 78dab91a0 and 7c66366eb: Hunny Sage KNOWN-FAIL BUG-36; Microbots/Glass Slipper/Tail Wagger already enforced (2026-12-11)
- [x] Step 2: Census every card printing a deck-building rule (grep printed text: "in your deck", "copies") so the model covers the full list -> target: ruling on this item
  > evidence: ruling 2026-12-11: census of printed deck rules = 5 cards (Hunny Sage, Glass Slipper x2, Microbots, Tail Wagger); only Hunny Sage unmodelled; app validateDeckLegality already enforces all (ink-waiver #1150) (2026-12-11)
- [x] Step 3: Model deck rules on the card definitions and read them in `validate-deck` -> target: lorcana-types, card files
  > evidence: fix/lorcana-deck-building-card-rules 9f1c62ff0: 5 deck-rule card files 14 pass; lorcana-types decks 43 pass; audit x2 4 pass; tsc cards 0; vp fmt --check 0; review: parent self-review (data-only change) (2026-12-11)
- [x] Step 4: Full card + engine suites and check-types on hp; record before/after counts against the baseline -> target: suite run on `fix/lorcana-deck-building-card-rules`
  > evidence: hp on 6de59de1+fix: engine 1371 pass / 2 fail, cards 10545 / 36 vs upstream 1371/2, 10537/36: 0 new failures (2026-12-11)
- [x] Step 5: Cherry-pick (-x) onto a new app stack and write the app handoff note (SHA, suite counts, which audit rows should flip to verified) -> target: `.roadmap/notes/`
  > evidence: on ink/app-stack-2026-12-11 as 361cdb51d (pushed, head a95906d9b); stack suites engine 1448/1, cards 10881/7 = baseline; audit repro 196 pass 0 regression; fuzz GATE PASS; handoff .roadmap/notes/2026-12-11-pin-candidate-a95906d9b.md (2026-12-11)

## ⚖️ Rulings

- **Ruling (2026-12-10, audit):** Reproduced 2026-12-10 (repro/extra/x2-bug36.test.ts): Microbots (cardCopyLimit no-limit) and The Glass Slipper (limit 2 across printings) are already enforced by validateDeckForFormat; only Christopher Robin - Hunny Sage (other Hunny characters of any ink) is missing. Narrow this item to Hunny Sage.
- **Ruling (2026-12-10, audit):** 2026-12-10: Dalmatian Puppy - Tail Wagger (008/038) "up to 99 copies" is not modelled either (missingImplementation, no deckConstructionRules). Include it with Hunny Sage.
- **Ruling (2026-12-11, agent):** CR 1.10.1.1 (60 cards, max 2 inks, max 4 copies) and CR 1.2.1 (card text supersedes). Census of printed deck-building rules: Christopher Robin - Hunny Sage, The Glass Slipper (both printings, max 2 combined), Microbots (no limit), Dalmatian Puppy - Tail Wagger (up to 99). Engine already enforced the last three (cardCopyLimit); the 2026-12-10 "Tail Wagger missing" note came from its missingImplementation flag. Fix: Hunny Sage declares deckConstructionRules ignore-ink-types for other Hunny characters (excludeSourceCard). App (read-only): project-ink validateDeckLegality (src/lib/decks/rules.ts:168) already enforces all four with its own Hunny Sage ink waiver (#1150); it does not call the engine validator. Left: Tail Wagger missingImplementation/missingTests flags.
- **Ruling (2026-12-25, agent):** The Glass Slipper: RAV_Kyle says exactly 2 copies, not up to 2. See BUG-397.
