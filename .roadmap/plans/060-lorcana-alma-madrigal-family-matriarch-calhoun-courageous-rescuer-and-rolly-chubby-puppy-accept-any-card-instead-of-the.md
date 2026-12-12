---
id: 60
title: Lorcana: Alma Madrigal - Family Matriarch, Calhoun - Courageous Rescuer and Rolly - Chubby Puppy accept any card instead of the printed card type
type: bug
version: 0.1.2
status: done
created: 2026-12-09
---

# 🐛 Plan 60: Lorcana: Alma Madrigal - Family Matriarch, Calhoun - Courageous Rescuer and Rolly - Chubby Puppy accept any card instead of the printed card type
> Type: bug · Target: v0.1.2

## 🔍 Symptom & Reproduction
- **Observed:** Alma Madrigal - Family Matriarch searches any card and puts it into hand; Calhoun - Courageous Rescuer returns any character; Rolly - Chubby Puppy inks any card from the discard.
- **Expected:** Only a Madrigal character (then shuffled and put on top of the deck), only a Racer character, only a character card, as printed.
- **Repro steps:** Audit `repro/cards/k5k10.test.ts` (K5, K6, K10); card tests in 004/002, 007/026, 008/026.

## 🩺 Root Cause
- **Culprit:** Card data 004/characters/002-alma-madrigal-family-matriarch.ts, 007/characters/026-calhoun-courageous-rescuer.ts, 008/characters/026-rolly-chubby-puppy.ts.
- **Why:** The printed card-type and classification filters were missing from the data (and Alma used putInto "hand").

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-12 2026-12-12 audit repro on ink/app 52dec9483: BUG-60 repros pass (or no repro entry), 0 regression
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-12 2026-12-12 BUG-60: regression test failed on upstream 6de59de1 and passes on the fix branch and on ink/app (28c0d6d98)
- **Fails if:** any card offers a non-matching card, Alma's card ends anywhere but the top of the deck, or another card's search/return/ink filter changes

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: executor on hp review3: repro k5k10 K5/K6/K10 0 pass / 7 fail on 6de59de1 (any card offered); new card tests 7 fail before (2026-12-12)
- [x] Step 2: Apply the fix
  > evidence: fix/lorcana-search-and-return-card-filters d99b2cdfb: card tests 17 pass / 0 fail; repro K5c/K6/K10 pass (K5a/b expect a prompt for a sole legal card, see ruling); tsc 0/0; review: parent self-review of the data diff (spec + quality) (2026-12-12)
- [x] Step 3: Verify suite is green## 🎯 Target Scope & Boundaries
  > evidence: hp review2 6de59de1+d99b2cdfb: engine 1371 pass / 2 fail, cards 10544 / 36 vs upstream 1371/2, 10537/36: 0 new failures; tsc 0/0 (2026-12-12)
- **Core objective:** Alma: search a Madrigal character, shuffle, put it on TOP (model: any card to hand). Calhoun: return a Racer character (no filter). Rolly: a character card into the inkwell (no cardType).
- **Out of scope:** other cards or rules than named here unless the same root cause covers them (list those in a ruling); the app; anything sent upstream without the owner's OK.
- **Found by:** the 2026-12-09 engine audit (CHORE-37), evidence in `.roadmap/notes/audit-2026-12-09/README.md`.

## 🏗️ Architectural Blueprint
- **Files:** cards 004/002, 007/026, 008/026; engine filter readers `search-deck-effect.ts:67`, `return-from-discard-effect.ts:298`, `targeting/runtime/target-analysis.ts:962` (engine paths under `submodules/lorcana/packages/lorcana/lorcana-engine/src/`, cards under `lorcana-cards/src/cards/`)
- **Repro (fails on 78dab91a0, controls pass):** `.roadmap/notes/audit-2026-12-09/repro/cards/k5k10.test.ts (K5, K6, K10)`
- **Downstream impact:** the app's games and bots on the next pin; the audit regression suite flips this item's repro to passing.

## ✅ Acceptance
- **Passes when:** each card offers only matching cards; Alma's card ends on top of the deck after the shuffle
- **Passes when:** the repro test fails before the fix and passes after, on `fix/lorcana-search-and-return-card-filters` cut from upstream main
- **Passes when:** focused tests and `check-types` are green, and the full card and engine suites on hp show no new failure against the stack baseline (cards 7 environment-only, engine 1)
- **Fails if:** any other card changes behaviour without being listed in a ruling, or a public export the app imports changes shape

## 🚶 Step-by-Step Checklist
- [x] Step 1: Re-run the repro on the current stack and confirm it still fails for the stated reason -> target: hp run, ruling
  > evidence: executor on hp review3: repro k5k10 K5/K6/K10 0 pass / 7 fail on 6de59de1 (any card offered); new card tests 7 fail before (2026-12-12)
- [x] Step 2: Find the root cause and census every card sharing it -> target: ruling on this item
  > evidence: ruling 2026-12-12: card data omitted printed filters; census of 106 effects, only Alma/Calhoun/Rolly wrong (2026-12-12)
- [x] Step 3: Fix on `fix/lorcana-search-and-return-card-filters`; move the repro into the card's or engine's own test file -> target: engine/card files
  > evidence: fix/lorcana-search-and-return-card-filters d99b2cdfb: card tests 17 pass / 0 fail; repro K5c/K6/K10 pass (K5a/b expect a prompt for a sole legal card, see ruling); tsc 0/0; review: parent self-review of the data diff (spec + quality) (2026-12-12)
- [x] Step 4: Full card + engine suites and check-types on hp; record before/after counts -> target: suite run
  > evidence: hp review2 6de59de1+d99b2cdfb: engine 1371 pass / 2 fail, cards 10544 / 36 vs upstream 1371/2, 10537/36: 0 new failures; tsc 0/0 (2026-12-12)
- [x] Step 5: Cherry-pick (-x) onto the app stack and add to the next app handoff note -> target: `.roadmap/notes/`
  > evidence: cherry-picked as 28c0d6d98; on ink/app 52dec9483 (pushed): stack suites engine 1504/1, cards 10966/7 vs fd9638fe8 1448/1, 10881/7: 0 new failures, tsc 0/0; audit repro 240 tests 218 pass 19 known-fail 0 regression; fuzz 1200 GATE PASS (concessions 47->46, same 9 action-limit seeds); handoff .roadmap/notes/2026-12-12-v0.1.2-pin-candidate-52dec9483.md (2026-12-12)

## ⚖️ Rulings

- **Ruling (2026-12-11, agent):** CHORE-37 probe (2026-12-11, stack a95906d9b) confirms Alma Madrigal - Family Matriarch TO THE TABLE and adds a second defect: the card is search-deck {putInto:"hand", shuffle:true} with no filter, so a non-Madrigal card can be searched AND the found card goes to hand. Printed: "search your deck for a Madrigal character card and reveal that card to all players. Shuffle your deck and put that card on top of it." Fix both. Probe: chore-37-probes/slice-4/p5.test.ts (two tests).
- **Ruling (2026-12-12, agent):** Printed: Alma 004-002 "search your deck for a Madrigal character card and reveal that card to all players. Shuffle your deck and put that card on top of it."; Calhoun 007-026 "return a Racer character card from your discard to your hand"; Rolly 008-026 "put a character card from your discard into your inkwell facedown and exerted". Cause: card data omitted the printed filters (and Alma put the card into hand). Fix: card data only (engine already honours cardType/classification, as Minnie Mouse - Drum Major and Wreck-It Ralph - Big Lug show). Census of 12 deck searches, 80 return-from-discard and 14 put-into-inkwell effects: only these three were wrong; any-card texts (Merlin - Intellectual Visionary, Hercules - Young Rescuer, Jiminy Cricket, All Is Found, Tipo, Daisy Duck, Winnie the Pooh, Cinderella, Fishbone Quill, Spyglass Hat) left alone. Repro K5a/K5b still fail only because they expect a prompt with a single legal Madrigal; the engine auto-picks a sole legal card, which is its normal behaviour for every search. The card ends on top as printed. The audit repro expectations for K5a/K5b need updating on ink/audit-suite.
