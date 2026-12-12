---
id: 61
title: Lorcana: discard effects ignore the plural "filters" field, so The Queen - Conceited Ruler can discard any character (009-001)
type: bug
version: 0.1.2
status: done
created: 2026-12-09
---

# 🐛 Plan 61: Lorcana: discard effects ignore the plural "filters" field, so The Queen - Conceited Ruler can discard any character (009-001)
> Type: bug · Target: v0.1.2

## 🔍 Symptom & Reproduction
- **Observed:** The Queen - Conceited Ruler's ROYAL SUMMONS lets the player discard any character card.
- **Expected:** Only a Princess or Queen character card can be discarded, as printed.
- **Repro steps:** Audit `repro/resolver` R1 (Queen refuses a non-Princess/Queen character); 009/characters/001-the-queen-conceited-ruler.test.ts, 008/characters/166-stitch-experiment-626.test.ts.

## 🩺 Root Cause
- **Culprit:** lorcana-engine runtime-moves/resolution/action-effects/discard-effect.ts (and the discard legality check in composed-effect-resolver.ts, target-analysis.ts discard descriptor).
- **Why:** The discard resolver read only the singular `filter` field and ignored the plural `filters` list the card data uses.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-12 2026-12-12 audit repro on ink/app 52dec9483: BUG-61 repros pass (or no repro entry), 0 regression
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-12 2026-12-12 BUG-61: regression test failed on upstream 6de59de1 and passes on the fix branch and on ink/app (6f41ff788)
- **Fails if:** a discard without `filters` behaves differently, or a card other than The Queen and Stitch changes behaviour without a ruling

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: executor on hp review4: repro R1 + new tests 15 pass / 6 fail on 6de59de1 (Queen discards a Hero) (2026-12-12)
- [x] Step 2: Apply the fix
  > evidence: fix/lorcana-discard-filters-plural 0c6477d0b: 21 pass / 0 fail; engine focused 288 pass / 0 fail; other discard cards 42/0; tsc 0/0; vp fmt --check clean; verifier (sonnet) PARTIAL: code correct, Stitch change needed a ruling (recorded) (2026-12-12)
- [x] Step 3: Verify suite is green## 🎯 Target Scope & Boundaries
  > evidence: hp review 6de59de1+0c6477d0b: engine 1371 pass / 2 fail, cards 10542 / 36 vs upstream 1371/2, 10537/36: 0 new failures; tsc 0/0 (2026-12-12)
- **Core objective:** discard-effect reads only `filter`; nested or-filters in `filters` are dropped. Stitch - Experiment 626's attribute filter works (refuted), The Queen's classification filter does not. Also the or-choice preview and target-analysis readers.
- **Out of scope:** other cards or rules than named here unless the same root cause covers them (list those in a ruling); the app; anything sent upstream without the owner's OK.
- **Found by:** the 2026-12-09 engine audit (CHORE-37), evidence in `.roadmap/notes/audit-2026-12-09/README.md`.

## 🏗️ Architectural Blueprint
- **Files:** `runtime-moves/resolution/action-effects/discard-effect.ts:51`, `composed-effect-resolver.ts:3922`, `targeting/runtime/target-analysis.ts:866-905`; cards 009/001, 009/205, p3-003 (engine paths under `submodules/lorcana/packages/lorcana/lorcana-engine/src/`, cards under `lorcana-cards/src/cards/`)
- **Repro (fails on 78dab91a0, controls pass):** `.roadmap/notes/audit-2026-12-09/repro/resolver/r1-discard-filters.test.ts`
- **Downstream impact:** the app's games and bots on the next pin; the audit regression suite flips this item's repro to passing.

## ✅ Acceptance
- **Passes when:** a non-Princess/Queen character is refused for ROYAL SUMMONS
- **Passes when:** Stitch behavior unchanged
- **Passes when:** the repro test fails before the fix and passes after, on `fix/lorcana-discard-filters-plural` cut from upstream main
- **Passes when:** focused tests and `check-types` are green, and the full card and engine suites on hp show no new failure against the stack baseline (cards 7 environment-only, engine 1)
- **Fails if:** any other card changes behaviour without being listed in a ruling, or a public export the app imports changes shape

## 🚶 Step-by-Step Checklist
- [x] Step 1: Re-run the repro on the current stack and confirm it still fails for the stated reason -> target: hp run, ruling
  > evidence: executor on hp review4: repro R1 + new tests 15 pass / 6 fail on 6de59de1 (Queen discards a Hero) (2026-12-12)
- [x] Step 2: Find the root cause and census every card sharing it -> target: ruling on this item
  > evidence: ruling 2026-12-12: discard resolver ignored plural filters; census Queen x3, Stitch x2 (2026-12-12)
- [x] Step 3: Fix on `fix/lorcana-discard-filters-plural`; move the repro into the card's or engine's own test file -> target: engine/card files
  > evidence: fix/lorcana-discard-filters-plural 0c6477d0b: 21 pass / 0 fail; engine focused 288 pass / 0 fail; other discard cards 42/0; tsc 0/0; vp fmt --check clean; verifier (sonnet) PARTIAL: code correct, Stitch change needed a ruling (recorded) (2026-12-12)
- [x] Step 4: Full card + engine suites and check-types on hp; record before/after counts -> target: suite run
  > evidence: hp review 6de59de1+0c6477d0b: engine 1371 pass / 2 fail, cards 10542 / 36 vs upstream 1371/2, 10537/36: 0 new failures; tsc 0/0 (2026-12-12)
- [x] Step 5: Cherry-pick (-x) onto the app stack and add to the next app handoff note -> target: `.roadmap/notes/`
  > evidence: cherry-picked as 6f41ff788; on ink/app 52dec9483 (pushed): stack suites engine 1504/1, cards 10966/7 vs fd9638fe8 1448/1, 10881/7: 0 new failures, tsc 0/0; audit repro 240 tests 218 pass 19 known-fail 0 regression; fuzz 1200 GATE PASS (concessions 47->46, same 9 action-limit seeds); handoff .roadmap/notes/2026-12-12-v0.1.2-pin-candidate-52dec9483.md (2026-12-12)

## ⚖️ Rulings

- **Ruling (2026-12-12, agent):** Printed 009-001 ROYAL SUMMONS: "choose and discard a Princess or Queen character card"; Stitch - Experiment 626 008-166/220: "choose and discard a card with {IW}". Cause: the discard resolver read only the singular `filter` and ignored the plural `filters` list. Fix (engine, narrow): discard-effect.ts, the discard legality check in composed-effect-resolver.ts and the private discard target descriptor in target-analysis.ts AND every `filters` entry with `filter`; no field means no change. Census: only The Queen (009-001, 009-205, P3-003) and Stitch (008-166, 008-220) use `filters` on a discard. Stitch behaviour changes, correctly per its text: with a hand holding both an inkable and a non-inkable card, picking the non-inkable card is now refused (the all-non-inkable skip is unchanged). Pre-existing gaps left alone (no current card hits them): planner.ts:1033-1075 and selection-context.ts:614-635 ignore `filters` when testing a discard inside an or-choice.
