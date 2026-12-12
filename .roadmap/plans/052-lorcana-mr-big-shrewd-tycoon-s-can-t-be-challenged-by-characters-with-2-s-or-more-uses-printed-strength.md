---
id: 52
title: Lorcana: Mr. Big - Shrewd Tycoon's "can't be challenged by characters with 2 {S} or more" uses printed strength
type: bug
version: 0.1.1
status: done
created: 2026-12-09
---

# 🐛 Plan 52: Lorcana: Mr. Big - Shrewd Tycoon's "can't be challenged by characters with 2 {S} or more" uses printed strength
> Type: bug · Target: v0.1.1

## 🔍 Symptom & Reproduction
- **Observed:** Mr. Big - Shrewd Tycoon's "can't be challenged by characters with 2 {S} or more" compares the attacker's printed strength, in the engine and in the bot planner.
- **Expected:** CR 6.6.1.1: modified characteristics apply immediately; the filter reads current strength.
- **Repro steps:** Audit `repro/moves/m6.test.ts`; `006/characters/174-mr-big-shrewd-tycoon.test.ts`; `automation/automated-actions.test.ts`.

## 🩺 Root Cause
- **Culprit:** `runtime-moves/rules/static-ability-utils.ts` hasStaticChallengerFilteredRestriction (~1056); callers in challenge-rules.ts and automation/planner.ts.
- **Why:** The filter read attackerDefinition.strength.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-11 audit-suite repro on stack a95906d9b: BUG-52 repro(s) reported FIXED, 0 regression; after pruning known failures 196 pass / 41 known-fail (open items only) / 0 regression
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-11 BUG-52: regression test failed on upstream 6de59de1 and passes on the fix branch (plan step 1 and fix-step evidence); also passes on the stack (b313415c2)
- **Fails if:** an unmodified attacker's result changes, or a previously green test fails

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: Mr. Big tests on 6de59de1: 3 pass 2 fail (buffed Expected false Received true; debuffed DEFENDER_CANT_BE_CHALLENGED); planner test Received [] (2026-12-11)
- [x] Step 2: Apply the fix
  > evidence: fix/lorcana-mr-big-current-strength 72e3baa5d: Mr. Big + 8 challengerFilter cards 33 pass; engine automation 174 pass; challenge 36 pass; tsc 0/0; vp fmt --check 0; review: parent self-review (found the planner call site, fixed) (2026-12-11)
- [x] Step 3: Verify suite is green## 🎯 Target Scope & Boundaries
  > evidence: hp on 6de59de1+fix: == engine: 1372pass / 2fail (base 1371pass / 2fail); == cards: 10539pass / 36fail (base 10537pass / 36fail): 0 new failures (2026-12-11)
- **Core objective:** CR 6.6.1: strength is the current modified value. static-ability-utils reads attackerDefinition.strength.
- **Out of scope:** other cards or rules than named here unless the same root cause covers them (list those in a ruling); the app; anything sent upstream without the owner's OK.
- **Found by:** the 2026-12-09 engine audit (CHORE-37), evidence in `.roadmap/notes/audit-2026-12-09/README.md`.

## 🏗️ Architectural Blueprint
- **Files:** `runtime-moves/rules/static-ability-utils.ts:1056-1061, 1135-1143`; card 006/174 (engine paths under `submodules/lorcana/packages/lorcana/lorcana-engine/src/`, cards under `lorcana-cards/src/cards/`)
- **Repro (fails on 78dab91a0, controls pass):** `.roadmap/notes/audit-2026-12-09/repro/moves/m6.test.ts`
- **Downstream impact:** the app's games and bots on the next pin; the audit regression suite flips this item's repro to passing.

## ✅ Acceptance
- **Passes when:** printed 1 {S} buffed to 3 cannot challenge Mr. Big; printed 3 debuffed to 1 can
- **Passes when:** the repro test fails before the fix and passes after, on `fix/lorcana-mr-big-current-strength` cut from upstream main
- **Passes when:** focused tests and `check-types` are green, and the full card and engine suites on hp show no new failure against the stack baseline (cards 7 environment-only, engine 1)
- **Fails if:** any other card changes behaviour without being listed in a ruling, or a public export the app imports changes shape

## 🚶 Step-by-Step Checklist
- [x] Step 1: Re-run the repro on the current stack and confirm it still fails for the stated reason -> target: hp run, ruling
  > evidence: audit-suite repro on 78dab91a0 and 7c66366eb: m6 KNOWN-FAIL BUG-52 (2026-12-11)
- [x] Step 2: Find the root cause and census every card sharing it -> target: ruling on this item
  > evidence: ruling 2026-12-11: printed strength in the challenger filter; Mr. Big is the only strength-comparison challengerFilter; cost/damage filters unaffected (2026-12-11)
- [x] Step 3: Fix on `fix/lorcana-mr-big-current-strength`; move the repro into the card's or engine's own test file -> target: engine/card files
  > evidence: fix/lorcana-mr-big-current-strength 72e3baa5d: Mr. Big + 8 challengerFilter cards 33 pass; engine automation 174 pass; challenge 36 pass; tsc 0/0; vp fmt --check 0; review: parent self-review (found the planner call site, fixed) (2026-12-11)
- [x] Step 4: Full card + engine suites and check-types on hp; record before/after counts -> target: suite run
  > evidence: hp on 6de59de1+fix: == engine: 1372pass / 2fail (base 1371pass / 2fail); == cards: 10539pass / 36fail (base 10537pass / 36fail): 0 new failures (2026-12-11)
- [x] Step 5: Cherry-pick (-x) onto the app stack and add to the next app handoff note -> target: `.roadmap/notes/`
  > evidence: on ink/app-stack-2026-12-11 as b313415c2 (pushed, head a95906d9b); stack suites engine 1448/1, cards 10881/7 = baseline; audit repro 196 pass 0 regression; fuzz GATE PASS; handoff .roadmap/notes/2026-12-11-pin-candidate-a95906d9b.md (2026-12-11)

## ⚖️ Rulings

- **Ruling (2026-12-11, agent):** Root cause: hasStaticChallengerFilteredRestriction read printed attacker strength (CR 6.6.1.1 requires the current value). Fix: optional getAttackerStrength reader, passed by challenge-rules (getEffectiveStrength) and by the bot planner (projected strength). Only Mr. Big - Shrewd Tycoon uses a strength-comparison challenger filter. Open: has-classification challenger filters (Captain Amelia) read printed classifications.
