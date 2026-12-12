---
id: 33
title: Lorcana: activated abilities whose effect starts with "If ..." cannot be used while the condition is false (Absorbing Bloom and 7 more)
type: bug
version: 0.1.1
status: done
created: 2026-12-09
---

# 🐛 Plan 33: Lorcana: activated abilities whose effect starts with "If ..." cannot be used while the condition is false (Absorbing Bloom and 7 more)
> Type: bug · Target: v0.1.1

## 🔍 Symptom & Reproduction
- **Observed:** Activated abilities printed "{cost} — If [condition], [effect]" are refused while the condition is false (13 cards, e.g. Absorbing Bloom, Discarded Armor).
- **Expected:** CR 4.4.2/4.4.3.4/6.7.2.1: only printed activation requirements gate activation; a secondary "if" is checked when the effect resolves, so the cost is paid and the effect does nothing.
- **Repro steps:** Audit `repro/extra/x1-bug33.test.ts`; card tests in the 12 touched card test files plus new `206-absorbing-bloom.test.ts`.

## 🩺 Root Cause
- **Culprit:** Card data: the 13 cards put the "if" on the ability-level `condition`, which `activate-ability.ts` (~926) treats as an activation restriction.
- **Why:** Ability-level condition = restriction by engine contract; the printed "if" is an effect condition.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-11 audit-suite repro on stack a95906d9b: BUG-33 repro(s) reported FIXED, 0 regression; after pruning known failures 196 pass / 41 known-fail (open items only) / 0 regression
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-11 BUG-33: regression test failed on upstream 6de59de1 and passes on the fix branch (plan step 1 and fix-step evidence); also passes on the stack (f0c2f684d)
- **Fails if:** a printed activation restriction (Pride Lands, Maui's Fish Hook, Heihei) becomes usable, or a previously green test fails

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: 41 tests on 6de59de1: 13 fail (the false-condition test of each of the 13 cards); audit x1-bug33 KNOWN-FAIL (2026-12-11)
- [x] Step 2: Apply the fix
  > evidence: fix/lorcana-activated-if-condition eb4a92fc2: 12 touched card files 41 pass 0 fail (hp); restriction tests Pride Lands/Maui's Fish Hook/Heihei pass; verifier CONFIRMED (sonnet, independent) (2026-12-11)
- [x] Step 3: Verify suite is green## 🎯 Target Scope & Boundaries
  > evidence: hp on 6de59de1+fix: engine 1371 pass / 2 fail, cards 10540 / 36 vs upstream 1371/2, 10537/36: 0 new failures; tsc 0/0 (2026-12-11)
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
- [x] Step 1: Rules ruling from the Comprehensive Rules (and any official ruling on these cards) -> target: `roadmap.py ruling 33`
  > evidence: audit-suite repro on 78dab91a0 and 7c66366eb: x1-bug33 KNOWN-FAIL BUG-33 (2026-12-11)
- [x] Step 2: Census of every activated ability carrying `condition`, tagged from printed text; this is the real list the fix must cover -> target: `.roadmap/notes/`
  > evidence: ruling 2026-12-10 (CR 4.4.3.4, 6.7.2.1); census .roadmap/notes/2026-12-11-bug-33-activated-condition-census.md: 329 activated abilities, 13 moved, 4 kept as restrictions (2026-12-11)
- [x] Step 3: Reproduce with failing tests for the 8 cards and one restriction card that must stay refused. If the test passes on the current engine (the engine is right and the app's check was wrong), stop: record a ruling "not an engine bug", write the harness finding into the evidence note for the app, and close the item as not-a-bug (as BUG-23 was). -> target: card test files
  > evidence: fix/lorcana-activated-if-condition eb4a92fc2: 12 touched card files 41 pass 0 fail (hp); restriction tests Pride Lands/Maui's Fish Hook/Heihei pass; verifier CONFIRMED (sonnet, independent) (2026-12-11)
- [x] Step 4: Fix and make the tests pass -> target: card files or activate-ability.ts
  > evidence: hp on 6de59de1+fix: engine 1371 pass / 2 fail, cards 10540 / 36 vs upstream 1371/2, 10537/36: 0 new failures; tsc 0/0 (2026-12-11)
- [x] Step 5: Full card + engine suites and check-types on hp; record before/after counts against the baseline -> target: suite run on `fix/lorcana-activated-if-condition`
  > evidence: hp on 6de59de1+fix (eb4a92fc2+98ace669c): engine 1371 pass / 2 fail, cards 10540 / 36 vs upstream 1371/2, 10537/36: 0 new failures (2026-12-11)
- [x] Step 6: Cherry-pick (-x) onto a new app stack and write the app handoff note -> target: `.roadmap/notes/`
  > evidence: on ink/app-stack-2026-12-11 as f0c2f684d (pushed, head a95906d9b); stack suites engine 1448/1, cards 10881/7 = baseline; audit repro 196 pass 0 regression; fuzz GATE PASS; handoff .roadmap/notes/2026-12-11-pin-candidate-a95906d9b.md (2026-12-11)

## ⚖️ Rulings

- **Ruling (2026-12-10, audit):** Reproduced 2026-12-10 (notes/audit-2026-12-09/repro/extra/x1-bug33.test.ts): activate-ability.ts:939 refuses the ability with ABILITY_CONDITION_NOT_MET when the condition is false (Absorbing Bloom, Chief - Seasoned Tracker); CR 4.4.3/4.4.4/6.7.2.1 say pay the cost and resolve with no effect. Confirmed. Other six cards not yet tested.
