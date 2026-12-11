---
id: 33
title: Lorcana: activated abilities whose effect starts with "If ..." cannot be used while the condition is false (Absorbing Bloom and 7 more)
type: bug
version: 0.1.1
status: planned
created: 2026-12-09
---

# 🐛 Plan 33: Lorcana: activated abilities whose effect starts with "If ..." cannot be used while the condition is false (Absorbing Bloom and 7 more)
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
- **Core objective:** `activate-ability.ts:939` refuses an activated ability whose `condition` is false (`ABILITY_CONDITION_NOT_MET`). Eight cards print the condition inside the effect ("⟳, 1 ⬡ — If a character was banished in a challenge this turn, draw a card"): Absorbing Bloom, Super Suit, Airfoil, Discarded Armor, Enigmatic Inkcaster, Julieta's Arepas, The Thunderquack, Chief - Seasoned Tracker. Settle from the Comprehensive Rules whether such an ability may be activated (costs paid, effect does nothing) when the condition is false, then make the engine match the ruling. Cards that print an activation restriction ("You can't use this ability unless…", "Activate only…") must keep being refused.
- **Out of scope:** triggered "if" conditions (handled elsewhere in `triggered-abilities/index.ts`); play conditions in `play-card.ts`.

## 🏗️ Architectural Blueprint
- **Files to read:** `submodules/lorcana/packages/lorcana/lorcana-engine/src/runtime-moves/moves/abilities/activate-ability.ts` (~920-945); the 8 card files (`013/items/206-absorbing-bloom.ts`, `012/items/066-super-suit.ts`, `003/items/097-airfoil.ts`, `013/items/204-discarded-armor.ts`, `010/items/100-enigmatic-inkcaster.ts`, `012/items/166-julietas-arepas.ts`, `011/items/202-the-thunderquack.ts`, `011/characters/179-chief-seasoned-tracker.ts`); the `lorcana-rules` skill and the Comprehensive Rules.
- **Files to modify:** either the card files (move the condition from the ability onto its effect) or the activation check (distinguish an activation restriction from an effect condition). Approach is the owner's call after step 1 (high-risk: rules interpretation, every activated ability).
- **Downstream impact:** every activated ability with a `condition`; the app's legal-move list (more moves become legal). Exerting an item with nothing to gain changes no lore, but can enable "whenever exerted" triggers, so this matters.
- **Evidence:** `.roadmap/notes/2026-12-09-app-audit-refused-moves-and-bug-candidates.md`

## ✅ Acceptance
- **Passes when:** a ruling quotes the Comprehensive Rules section that decides it, recorded on this item before any code changes
- **Passes when:** (if the ruling says activation is legal) each of the 8 cards can be activated with the condition false, its costs are paid, and its effect does nothing; with the condition true the effect happens
- **Passes when:** a card that prints an activation restriction is still refused, by test
- **Passes when:** a census lists every activated ability with a `condition`, each tagged "activation restriction" or "effect condition" from its printed text
- **Passes when:** a test that fails on `78dab91a0` (and on upstream `6de59de1`) passes after the fix, on branch `fix/lorcana-activated-if-condition` cut from upstream main
- **Passes when:** focused `bun test` and `check-types` (engine, cards) are green, and the full card and engine suites on hp show no new failure against the stack baseline (cards: 7 environment-only `generate-legacy-card-map`; engine: 1, the seat-count test of #241)
- **Fails if:** the fix lands without a test that first reproduced the bug through the engine's real move path (not the app's audit)
- **Fails if:** any card outside this item changes behaviour, or a public export the app imports changes shape

## 🚶 Step-by-Step Checklist
- [ ] Step 1: Rules ruling from the Comprehensive Rules (and any official ruling on these cards) -> target: `roadmap.py ruling 33`
- [ ] Step 2: Census of every activated ability carrying `condition`, tagged from printed text; this is the real list the fix must cover -> target: `.roadmap/notes/`
- [ ] Step 3: Reproduce with failing tests for the 8 cards and one restriction card that must stay refused. If the test passes on the current engine (the engine is right and the app's check was wrong), stop: record a ruling "not an engine bug", write the harness finding into the evidence note for the app, and close the item as not-a-bug (as BUG-23 was). -> target: card test files
- [ ] Step 4: Fix and make the tests pass -> target: card files or activate-ability.ts
- [ ] Step 5: Full card + engine suites and check-types on hp; record before/after counts against the baseline -> target: suite run on `fix/lorcana-activated-if-condition`
- [ ] Step 6: Cherry-pick (-x) onto a new app stack and write the app handoff note -> target: `.roadmap/notes/`

## ⚖️ Rulings

- **Ruling (2026-12-10, audit):** Reproduced 2026-12-10 (notes/audit-2026-12-09/repro/extra/x1-bug33.test.ts): activate-ability.ts:939 refuses the ability with ABILITY_CONDITION_NOT_MET when the condition is false (Absorbing Bloom, Chief - Seasoned Tracker); CR 4.4.3/4.4.4/6.7.2.1 say pay the cost and resolve with no effect. Confirmed. Other six cards not yet tested.
