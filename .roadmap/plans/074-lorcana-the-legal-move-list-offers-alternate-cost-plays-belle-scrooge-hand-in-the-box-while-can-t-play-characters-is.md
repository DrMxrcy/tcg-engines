---
id: 74
title: Lorcana: the legal-move list offers alternate-cost plays (Belle, Scrooge, Hand-in-the-Box) while "can't play characters" is active
type: bug
version: 0.1.3
status: done
created: 2026-12-09
bugsFound: 98
---

# 🐛 Plan 74: Lorcana: the legal-move list offers alternate-cost plays (Belle, Scrooge, Hand-in-the-Box) while "can't play characters" is active
> Type: bug · Target: v0.1.3

## 🔍 Symptom & Reproduction
- **Observed:** On ink/app ee959f6a7 and upstream 6de59de1, with "can't play characters" active, getAvailableMoves lists Belle - Apprentice Inventor, Scrooge McDuck - Resourceful Miser and Hand-in-the-Box - Sid's Toy as playable (audit repro b3b: 3 fail), and the play then fails validation.
- **Expected:** the legal-move list only offers plays the validator accepts.
- **Repro steps:** opponent plays a cant-play-characters restriction; on your turn read getAvailableMoves playCard with the alt-cost card in hand and its cost payable. Tests: 007/characters/159-belle-apprentice-inventor.test.ts, 007/characters/154-scrooge-mcduck-resourceful-miser.test.ts, 012/characters/114-hand-in-the-box-sids-toy.test.ts.

## 🩺 Root Cause
- **Culprit:** lorcana-engine-base.ts getAvailableMoves alt-cost blocks (sacrifice-item, exert-4-items, put-toy-character-on-deck-bottom) pushed the card after a shallow resource check.
- **Why:** the shallow check never ran validateMove, so play restrictions (checked in play-card.ts getPlayRestrictionError) were skipped.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-18 2026-12-18 stack ac231d05f: audit repro b3 and b3b 4 FIXED; card tests assert the 3 cards are not listed under cant-play-characters
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-18 on 6de59de1 with lorcana-engine-base.ts reverted: the 3 new restricted tests fail; with fix 24/0, existing positive listing tests still pass
- **Fails if:** a legal alt-cost play stops being listed, or a previously green test fails

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: fivem ink/app ee959f6a7 + upstream 6de59de1: audit repro b3b Belle, Scrooge, Hand-in-the-Box listed under cant-play-characters (3 fail), plain character control passes (2026-12-18)
- [x] Step 2: Apply the fix
  > evidence: 9e18744a7 lorcana-engine-base.ts: each alt-cost listing now requires validateMove("playCard") with a concrete sacrificeTarget / 4 exertTargets / deckBottomTarget (2026-12-18)
- [x] Step 3: Verify suite is green
  > evidence: fix branch engine 1371/2 cards 10540/36 vs upstream 1371/2 10537/36 (+3 new tests): 0 new; tsc 0 x3; verifier CONFIRMED (2026-12-18)

## 🎯 Target Scope & Boundaries
- **Core objective:** getAvailableMoves pushes sacrifice/exert-items/toy-to-bottom plays from a shallow check without validateMove, so the list diverges from the validator. The planner also never offers these alt-cost plays (separate, lower priority).
- **Out of scope:** other cards or rules than named here unless the same root cause covers them (list those in a ruling); the app; anything sent upstream without the owner's OK.
- **Found by:** the 2026-12-09 engine audit (CHORE-37), evidence in `.roadmap/notes/audit-2026-12-09/README.md`.

## 🏗️ Architectural Blueprint
- **Files:** `lorcana-engine-base.ts:4940-5003`; `automation/planner.ts:2123-2330` (engine paths under `submodules/lorcana/packages/lorcana/lorcana-engine/src/`, cards under `lorcana-cards/src/cards/`)
- **Repro (fails on 78dab91a0, controls pass):** `.roadmap/notes/audit-2026-12-09/repro/bot/b3b.test.ts`
- **Downstream impact:** the app's games and bots on the next pin; the audit regression suite flips this item's repro to passing.

## ✅ Acceptance
- **Passes when:** under a cant-play-characters restriction those plays are not listed
- **Passes when:** every listed play validates (property test over the fuzz states)
- **Passes when:** the repro test fails before the fix and passes after, on `fix/lorcana-available-moves-validate-alt-cost` cut from upstream main
- **Passes when:** focused tests and `check-types` are green, and the full card and engine suites on hp show no new failure against the stack baseline (cards 7 environment-only, engine 1)
- **Fails if:** any other card changes behaviour without being listed in a ruling, or a public export the app imports changes shape

## 🚶 Step-by-Step Checklist
- [x] Step 1: Re-run the repro on the current stack and confirm it still fails for the stated reason -> target: hp run, ruling
  > evidence: fivem stack ee959f6a7: b3b 3 fail confirmed (listing without validateMove); ruling recorded (2026-12-18)
- [x] Step 2: Find the root cause and census every card sharing it -> target: ruling on this item
  > evidence: census: 4 printings use these alt costs (Belle 007-159 + promo p3-037, Scrooge 007-154, Hand-in-the-Box 012-114); put-5-character-cards-on-deck-bottom-to-shift goes through the shift path (already validated); ruling recorded (2026-12-18)
- [x] Step 3: Fix on `fix/lorcana-available-moves-validate-alt-cost`; move the repro into the card's or engine's own test file -> target: engine/card files
  > evidence: fix/lorcana-available-moves-validate-alt-cost 9e18744a7 (pushed); restricted tests in the 3 card files: 3 fail before, 24/0 after (2026-12-18)
- [x] Step 4: Full card + engine suites and check-types on hp; record before/after counts -> target: suite run
  > evidence: fix branch 1371/2, 10540/36 (0 new vs upstream); stack ac231d05f engine 1521/1 cards 10981/7 (0 new vs ee959f6a7); tsc 0 x3; repro 10 fixed 0 regression; fuzz 1200 winners GATE PASS (2026-12-18)
- [x] Step 5: Cherry-pick (-x) onto the app stack and add to the next app handoff note -> target: `.roadmap/notes/`
  > evidence: ink/app ee959f6a7 -> ac231d05f (fast-forward, pushed); handoff .roadmap/notes/2026-12-17-v0.1.3-pin-candidate.md (2026-12-18)

## ⚖️ Rulings

- **Ruling (2026-12-18, engineer):** Root cause: getAvailableMoves listed sacrifice-item, exert-4-items and put-toy-character-on-deck-bottom plays after a shallow resource check, skipping validateMove (and so play restrictions). Fix validates each with a concrete item/Toy. Census: Belle (both printings), Scrooge, Hand-in-the-Box. The planner never offers these plays; that gap stays out of scope.
