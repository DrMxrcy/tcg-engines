---
id: 46
title: Lorcana: Gantu - Experienced Enforcer's "+2 to play actions or items" is required but never paid (007-199)
type: bug
version: 0.1.1
status: done
created: 2026-12-09
---

# 🐛 Plan 46: Lorcana: Gantu - Experienced Enforcer's "+2 to play actions or items" is required but never paid (007-199)
> Type: bug · Target: v0.1.1

## 🔍 Symptom & Reproduction
- **Observed:** Gantu - Experienced Enforcer's "+2 to play actions or items" is required to play but never paid: a cost-3 action with 5 ink exerts only 3.
- **Expected:** Printed text: each player pays 2 {I} more to play actions or items; the full increased cost is exerted.
- **Repro steps:** Audit `repro/moves/m1.test.ts`; `007/characters/199-gantu-experienced-enforcer.test.ts` (action, item, character control).

## 🩺 Root Cause
- **Culprit:** `runtime-moves/moves/core/play-card.ts` execute "standard" (~2382) omitted computeCostIncrease.
- **Why:** validate and the move list add the increase, execute paid base minus reductions only.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-11 audit-suite repro on stack a95906d9b: BUG-46 repro(s) reported FIXED, 0 regression; after pruning known failures 196 pass / 41 known-fail (open items only) / 0 regression
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-11 BUG-46: regression test failed on upstream 6de59de1 and passes on the fix branch (plan step 1 and fix-step evidence); also passes on the stack (52186f4c7)
- **Fails if:** a play without a cost-increase source changes its paid cost, or a previously green test fails

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: Gantu tests on 6de59de1: 10 pass 2 fail (action Expected 5 Received 3; item Expected 4 Received 2) (2026-12-11)
- [x] Step 2: Apply the fix
  > evidence: fix/lorcana-gantu-cost-increase-paid bcac74756: Gantu 12 pass; play-card engine 53 pass; set-007 release notes 59 pass; tsc 0/0; verifier CONFIRMED (sonnet; two Gantus, opponent Gantu, reduction+increase, cost-0 probes pass) (2026-12-11)
- [x] Step 3: Verify suite is green## 🎯 Target Scope & Boundaries
  > evidence: hp on 6de59de1+fix: engine 1371 pass / 2 fail, cards 10540 / 36 vs upstream 1371/2, 10537/36: 0 new failures (2026-12-11)
- **Core objective:** CR 4.3.2.3: total cost includes modifiers. play-card validate passes costIncrease to getStandardPlayCardBasicCost, execute does not, so only the base cost is exerted. Check every other cost-increase source shares the fix.
- **Out of scope:** other cards or rules than named here unless the same root cause covers them (list those in a ruling); the app; anything sent upstream without the owner's OK.
- **Found by:** the 2026-12-09 engine audit (CHORE-37), evidence in `.roadmap/notes/audit-2026-12-09/README.md`.

## 🏗️ Architectural Blueprint
- **Files:** `runtime-moves/moves/core/play-card.ts:985-993, 1507, 2382` (engine paths under `submodules/lorcana/packages/lorcana/lorcana-engine/src/`, cards under `lorcana-cards/src/cards/`)
- **Repro (fails on 78dab91a0, controls pass):** `.roadmap/notes/audit-2026-12-09/repro/moves/m1.test.ts`
- **Downstream impact:** the app's games and bots on the next pin; the audit regression suite flips this item's repro to passing.

## ✅ Acceptance
- **Passes when:** cost-3 action under Gantu with 5 ink exerts 5 ink
- **Passes when:** existing Gantu tests still green; list of other cost-increase cards checked
- **Passes when:** the repro test fails before the fix and passes after, on `fix/lorcana-gantu-cost-increase-paid` cut from upstream main
- **Passes when:** focused tests and `check-types` are green, and the full card and engine suites on hp show no new failure against the stack baseline (cards 7 environment-only, engine 1)
- **Fails if:** any other card changes behaviour without being listed in a ruling, or a public export the app imports changes shape

## 🚶 Step-by-Step Checklist
- [x] Step 1: Re-run the repro on the current stack and confirm it still fails for the stated reason -> target: hp run, ruling
  > evidence: audit-suite repro on 78dab91a0 and 7c66366eb: m1 KNOWN-FAIL BUG-46 (2026-12-11)
- [x] Step 2: Find the root cause and census every card sharing it -> target: ruling on this item
  > evidence: ruling 2026-12-11: play-card execute omitted the increase; Gantu is the only cost-increase static; validate, move list, play-by-effect, projection and planner already include it (2026-12-11)
- [x] Step 3: Fix on `fix/lorcana-gantu-cost-increase-paid`; move the repro into the card's or engine's own test file -> target: engine/card files
  > evidence: fix/lorcana-gantu-cost-increase-paid bcac74756: Gantu 12 pass; play-card engine 53 pass; set-007 release notes 59 pass; tsc 0/0; verifier CONFIRMED (sonnet; two Gantus, opponent Gantu, reduction+increase, cost-0 probes pass) (2026-12-11)
- [x] Step 4: Full card + engine suites and check-types on hp; record before/after counts -> target: suite run
  > evidence: hp on 6de59de1+fix: engine 1371 pass / 2 fail, cards 10540 / 36 vs upstream 1371/2, 10537/36: 0 new failures (2026-12-11)
- [x] Step 5: Cherry-pick (-x) onto the app stack and add to the next app handoff note -> target: `.roadmap/notes/`
  > evidence: on ink/app-stack-2026-12-11 as 52186f4c7 (pushed, head a95906d9b); stack suites engine 1448/1, cards 10881/7 = baseline; audit repro 196 pass 0 regression; fuzz GATE PASS; handoff .roadmap/notes/2026-12-11-pin-candidate-a95906d9b.md (2026-12-11)

## ⚖️ Rulings

- **Ruling (2026-12-11, agent):** Root cause: play-card.ts execute "standard" paid getStandardPlayCardBasicCost without computeCostIncrease while validate and the move list included it. Gantu - Experienced Enforcer is the only cost-increase static (census). No other card changes behaviour. Left: shiftPlayCost (card-derived.ts:192) omits the increase, harmless since Gantu hits actions/items only.
