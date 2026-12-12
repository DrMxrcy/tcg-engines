---
id: 67
title: Lorcana: "During your turn" triggers on Dawson, Chief Tui, Merida and Ares also fire on the opponent's turn
type: bug
version: 0.1.2
status: done
created: 2026-12-09
---

# 🐛 Plan 67: Lorcana: "During your turn" triggers on Dawson, Chief Tui, Merida and Ares also fire on the opponent's turn
> Type: bug · Target: v0.1.2

## 🔍 Symptom & Reproduction
- **Observed:** "Once during your turn, whenever ..." triggers on Dawson - Puzzling Sleuth, Chief Tui - Weaving a Tale, Merida - Wisp Conjurer and Ares - God of War also fire on the opponent's turn.
- **Expected:** CR 6.1.13.1: a "during your turn" trigger is not added to the bag on an opponent's turn.
- **Repro steps:** Audit repro T3 / T3b; card tests of Dawson 007-161, Chief Tui 011-161, Merida 013-050, Ares 010-104.

## 🩺 Root Cause
- **Culprit:** Card data of 9 files (Dawson, Chief Tui, Merida x2, Ares, Alma - Accepting Grandmother, Antonio - Friend to All, Powerline x2).
- **Why:** Their trigger restrictions carried once-per-turn (or nothing) but no during-turn gate.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-12 2026-12-12 audit repro on ink/app 52dec9483: BUG-67 repros pass (or no repro entry), 0 regression
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-12 2026-12-12 BUG-67: regression test failed on upstream 6de59de1 and passes on the fix branch and on ink/app (ec27077b4)
- **Fails if:** a gated trigger stops firing on its controller's turn, or a card outside the census changes

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: executor on hp review3: repro T3/T3b 4 fail on 6de59de1 (e.g. Dawson ink-trigger fires on opponent turn, Expected 0 Received 1); 8 new tests fail (2026-12-12)
- [x] Step 2: Apply the fix
  > evidence: fix/lorcana-during-your-turn-trigger-gates af316f6e4: 39 pass / 1 fail (pre-existing Alma - Accepting Grandmother sing-together test, fails identically before); tsc 0/0; vp fmt clean; review: parent self-review of the data diff (2026-12-12)
- [x] Step 3: Verify suite is green## 🎯 Target Scope & Boundaries
  > evidence: hp b7 6de59de1+af316f6e4: engine 1371 pass / 2 fail, cards 10549 / 36 vs upstream 1371/2, 10537/36: 0 new failures; tsc 0/0 (2026-12-12)
- **Core objective:** CR 6.1.13.1/6.1.13.6. The models carry once-per-turn but no during-turn restriction: Dawson - Puzzling Sleuth 007-161, Chief Tui - Weaving a Tale 011-161, Merida - Wisp Conjurer 013-050/231, Ares - God of War 010-104; check Alma 008-034, Antonio 008-005, Powerline 009-110/233.
- **Out of scope:** other cards or rules than named here unless the same root cause covers them (list those in a ruling); the app; anything sent upstream without the owner's OK.
- **Found by:** the 2026-12-09 engine audit (CHORE-37), evidence in `.roadmap/notes/audit-2026-12-09/README.md`.

## 🏗️ Architectural Blueprint
- **Files:** card files above (engine paths under `submodules/lorcana/packages/lorcana/lorcana-engine/src/`, cards under `lorcana-cards/src/cards/`)
- **Repro (fails on 78dab91a0, controls pass):** `.roadmap/notes/audit-2026-12-09/repro/triggers/t3.test.ts, t3b.test.ts`
- **Downstream impact:** the app's games and bots on the next pin; the audit regression suite flips this item's repro to passing.

## ✅ Acceptance
- **Passes when:** each trigger does not enter the bag on the opponent's turn and still does on yours
- **Passes when:** the repro test fails before the fix and passes after, on `fix/lorcana-during-your-turn-trigger-gates` cut from upstream main
- **Passes when:** focused tests and `check-types` are green, and the full card and engine suites on hp show no new failure against the stack baseline (cards 7 environment-only, engine 1)
- **Fails if:** any other card changes behaviour without being listed in a ruling, or a public export the app imports changes shape

## 🚶 Step-by-Step Checklist
- [x] Step 1: Re-run the repro on the current stack and confirm it still fails for the stated reason -> target: hp run, ruling
  > evidence: executor on hp review3: repro T3/T3b 4 fail on 6de59de1 (e.g. Dawson ink-trigger fires on opponent turn, Expected 0 Received 1); 8 new tests fail (2026-12-12)
- [x] Step 2: Find the root cause and census every card sharing it -> target: ruling on this item
  > evidence: ruling 2026-12-12: missing during-turn gate; census 9 files (2026-12-12)
- [x] Step 3: Fix on `fix/lorcana-during-your-turn-trigger-gates`; move the repro into the card's or engine's own test file -> target: engine/card files
  > evidence: fix/lorcana-during-your-turn-trigger-gates af316f6e4: 39 pass / 1 fail (pre-existing Alma - Accepting Grandmother sing-together test, fails identically before); tsc 0/0; vp fmt clean; review: parent self-review of the data diff (2026-12-12)
- [x] Step 4: Full card + engine suites and check-types on hp; record before/after counts -> target: suite run
  > evidence: hp b7 6de59de1+af316f6e4: engine 1371 pass / 2 fail, cards 10549 / 36 vs upstream 1371/2, 10537/36: 0 new failures; tsc 0/0 (2026-12-12)
- [x] Step 5: Cherry-pick (-x) onto the app stack and add to the next app handoff note -> target: `.roadmap/notes/`
  > evidence: cherry-picked as ec27077b4; on ink/app 52dec9483 (pushed): stack suites engine 1504/1, cards 10966/7 vs fd9638fe8 1448/1, 10881/7: 0 new failures, tsc 0/0; audit repro 240 tests 218 pass 19 known-fail 0 regression; fuzz 1200 GATE PASS (concessions 47->46, same 9 action-limit seeds); handoff .roadmap/notes/2026-12-12-v0.1.2-pin-candidate-52dec9483.md (2026-12-12)

## ⚖️ Rulings

- **Ruling (2026-12-12, agent):** Printed "Once during your turn, whenever ..." (Merida BECKON: "During your turn, whenever ..."). CR 6.1.13.1 and 6.1.13.6: a during ability does not apply outside the period; the CR Jafar/Thebes examples say the trigger is not added to the bag on an opponent's turn. Cause: card data lacked the during-turn gate. Fix: card data only, { type: "during-turn", whose: "your" } in trigger restrictions (the shape ~178 gated cards use). Census of every "during your turn, whenever/when/the first time" text without a gate: Dawson 007-161, Chief Tui 011-161, Merida 013-050/231, Ares 010-104, Alma Madrigal - Accepting Grandmother 008-034, Antonio Madrigal - Friend to All 008-005, Powerline 009-110/233. Singing triggers (Alma, Antonio, Powerline) cannot fire on an opponent's turn today, so those get data-shape tests only. Maleficent 003-051/209 and Look What You've Done 013-200 were already gated.
