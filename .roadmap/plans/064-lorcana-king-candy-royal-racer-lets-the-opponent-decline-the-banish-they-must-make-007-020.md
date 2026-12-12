---
id: 64
title: Lorcana: King Candy - Royal Racer lets the opponent decline the banish they must make (007-020)
type: bug
version: 0.1.2
status: done
created: 2026-12-09
---

# 🐛 Plan 64: Lorcana: King Candy - Royal Racer lets the opponent decline the banish they must make (007-020)
> Type: bug · Target: v0.1.2

## 🔍 Symptom & Reproduction
- **Observed:** King Candy - Royal Racer: when another of your Racers is banished, each opponent is offered a decline and can skip the banish.
- **Expected:** Printed: "each opponent chooses and banishes one of their characters" — mandatory (no "may").
- **Repro steps:** Audit `repro/cards/k5k10.test.ts` K9; 007/characters/020-king-candy-royal-racer.test.ts.

## 🩺 Root Cause
- **Culprit:** Card data 007/characters/020-king-candy-royal-racer.ts.
- **Why:** The banish was wrapped in an optional with chooser OPPONENT, so the opponent was offered a decline.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-12 2026-12-12 audit repro on ink/app 52dec9483: BUG-64 repros pass (or no repro entry), 0 regression
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-12 2026-12-12 BUG-64: regression test failed on upstream 6de59de1 and passes on the fix branch and on ink/app (4466989ab+810a63761)
- **Fails if:** the opponent can still decline while they have a character, or Lady Tremaine - Imperious Queen and other "each opponent chooses" cards change

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: executor on hp review4: new test 3 pass / 1 fail on 6de59de1 (optional-selection offered); repro K9 "banished 0" after decline (2026-12-12)
- [x] Step 2: Apply the fix
  > evidence: fix/lorcana-king-candy-mandatory-banish 41f387b46: 4 pass / 0 fail; decline refused (RESOLVE_EFFECT_TARGETS_REQUIRED); tsc 0/0; vp fmt clean; review: parent self-review of the data diff (2026-12-12)
- [x] Step 3: Verify suite is green## 🎯 Target Scope & Boundaries
  > evidence: hp review 6de59de1+41f387b46: engine 1371 pass / 2 fail, cards 10538 / 36 vs upstream 1371/2, 10537/36: 0 new failures; tsc 0/0 (2026-12-12)
- **Core objective:** Printed "each opponent chooses and banishes one of their characters" is mandatory; the model wraps it in optional. Pocahontas - Steadfast Traveler has the same harmless pattern; check it.
- **Out of scope:** other cards or rules than named here unless the same root cause covers them (list those in a ruling); the app; anything sent upstream without the owner's OK.
- **Found by:** the 2026-12-09 engine audit (CHORE-37), evidence in `.roadmap/notes/audit-2026-12-09/README.md`.

## 🏗️ Architectural Blueprint
- **Files:** card 007/020 (+ 012/171, 220, p3-048 check) (engine paths under `submodules/lorcana/packages/lorcana/lorcana-engine/src/`, cards under `lorcana-cards/src/cards/`)
- **Repro (fails on 78dab91a0, controls pass):** `.roadmap/notes/audit-2026-12-09/repro/cards/k5k10.test.ts (K9)`
- **Downstream impact:** the app's games and bots on the next pin; the audit regression suite flips this item's repro to passing.

## ✅ Acceptance
- **Passes when:** the opponent cannot decline while they have a character
- **Passes when:** the repro test fails before the fix and passes after, on `fix/lorcana-king-candy-mandatory-banish` cut from upstream main
- **Passes when:** focused tests and `check-types` are green, and the full card and engine suites on hp show no new failure against the stack baseline (cards 7 environment-only, engine 1)
- **Fails if:** any other card changes behaviour without being listed in a ruling, or a public export the app imports changes shape

## 🚶 Step-by-Step Checklist
- [x] Step 1: Re-run the repro on the current stack and confirm it still fails for the stated reason -> target: hp run, ruling
  > evidence: executor on hp review4: new test 3 pass / 1 fail on 6de59de1 (optional-selection offered); repro K9 "banished 0" after decline (2026-12-12)
- [x] Step 2: Find the root cause and census every card sharing it -> target: ruling on this item
  > evidence: ruling 2026-12-12: optional wrapper on a mandatory opponent banish; census King Candy only (+ Pocahontas filed) (2026-12-12)
- [x] Step 3: Fix on `fix/lorcana-king-candy-mandatory-banish`; move the repro into the card's or engine's own test file -> target: engine/card files
  > evidence: fix/lorcana-king-candy-mandatory-banish 41f387b46: 4 pass / 0 fail; decline refused (RESOLVE_EFFECT_TARGETS_REQUIRED); tsc 0/0; vp fmt clean; review: parent self-review of the data diff (2026-12-12)
- [x] Step 4: Full card + engine suites and check-types on hp; record before/after counts -> target: suite run
  > evidence: hp review 6de59de1+41f387b46: engine 1371 pass / 2 fail, cards 10538 / 36 vs upstream 1371/2, 10537/36: 0 new failures; tsc 0/0 (2026-12-12)
- [x] Step 5: Cherry-pick (-x) onto the app stack and add to the next app handoff note -> target: `.roadmap/notes/`
  > evidence: cherry-picked as 4466989ab+810a63761; on ink/app 52dec9483 (pushed): stack suites engine 1504/1, cards 10966/7 vs fd9638fe8 1448/1, 10881/7: 0 new failures, tsc 0/0; audit repro 240 tests 218 pass 19 known-fail 0 regression; fuzz 1200 GATE PASS (concessions 47->46, same 9 action-limit seeds); handoff .roadmap/notes/2026-12-12-v0.1.2-pin-candidate-52dec9483.md (2026-12-12)
- [x] Step 9: Fix: Lorcana: Pocahontas - Steadfast Traveler offers a decline on its mandatory "return a location card" (012-171, 220, P3-048) -> target: TBD
  > evidence: fix/lorcana-king-candy-mandatory-banish 411a3c209 (Pocahontas 012-171/220/P3-048 mandatory return): 3 pass / 4 fail before, 11 pass / 0 fail after; empty-discard case leaves no pending choice; tsc 0/0; vp fmt clean; suites hp review 6de59de1+41f387b46+411a3c209: engine 1371/2, cards 10544/36 vs 1371/2, 10537/36: 0 new failures (2026-12-12)

## ⚖️ Rulings

- **Ruling (2026-12-12, agent):** Printed 007-020: "Whenever one of your other Racer characters is banished, each opponent chooses and banishes one of their characters." No "may", so mandatory. Cause: card data wrapped the banish in optional with chooser OPPONENT. Fix: card data only, plain banish chosenBy opponent inside for-each-opponent, the shape of Lady Tremaine - Imperious Queen 002-110. Census of "chooses and banishes" / "each opponent chooses" and optional+chooser OPPONENT: only King Candy was wrong (Daisy Duck 007-108 and Lucifer 002-085 use choice). Audit repro K9 asserts a decline then exactly one banish; that assertion is wrong (the opponent must choose), the new card test covers the right behaviour and the audit expectation needs updating on ink/audit-suite. Found while censusing: Pocahontas - Steadfast Traveler (012-171, 220, P3-048) wraps a mandatory "return a location card" in optional; filed separately.

## 🐞 Found during build

- Step 9: Lorcana: Pocahontas - Steadfast Traveler offers a decline on its mandatory "return a location card" (012-171, 220, P3-048) (2026-12-12) — observed: Found in the BUG-64 census: card data wraps the printed mandatory return in an optional with the controller choosing, so the player can skip it.
