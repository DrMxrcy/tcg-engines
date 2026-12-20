---
id: 177
title: Lorcana: classifications granted by activated or temporary effects (Detective's Badge, Magical Hunny Staff) are not seen by static abilities that filter on a classification
type: bug
version: 0.4.0
status: done
created: 2026-12-20
---

# 🐛 Plan 177: Lorcana: classifications granted by activated or temporary effects (Detective's Badge, Magical Hunny Staff) are not seen by static abilities that filter on a classification
> Type: bug · Target: v0.4.0

## 🔍 Symptom & Reproduction
- **Observed:** Found in the BUG-139 re-review: only static grant-classification entries reach the static-effect registry; activated/temporary grants never enter it. Also noted (low, unmeasured): planner isDefenderUnchallengeableForAttacker fetches the committed-state registry per attacker/defender pair (planner.ts:2933); hoist out of the loop if profiling shows cost.
- **Expected:** A classification granted until a turn boundary (Detective's Badge, Magical Hunny Staff) counts for other static abilities (Judy Hopps - Lead Detective, Owl - Hunny Ranger).
- **Repro steps:** Detective's Badge on a character with Judy Hopps - Lead Detective in play: the badged character should gain Alert.

## 🩺 Root Cause
- **Culprit:** rules/derived-state.ts getActiveStaticClassificationGrants returned [] without a registry, dropping temporaryClassifications too
- **Why:** static conditions and targets run with disableFilterRegistry during the registry build

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-20 badged character gains Alert; Staff Hunny gives Owl Resist 2
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-20 before 2 fail, after 7 pass
- **Fails if:** static classification grants or printed classifications change

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: Badge+Judy and Staff+Owl tests before: Expected true Received false; Expected 2 Received null (5 pass 2 fail); ink/app ad9d8fdbc (2026-12-20)
- [x] Step 2: Apply the fix
  > evidence: temporaryClassifications read from meta with or without a registry (4 lines); lane executor; verifier (sonnet) CONFIRMED; Pass 1 ordering gap filed as BUG-179; temporary grants in challenge/planner readers latent (no current card); planner per-pair registry left until profiling shows a cost (2026-12-20)
- [x] Step 3: Verify suite is green
  > evidence: fivem at ink/app ad9d8fdbc (batch: 178,163,177): engine 1679 pass / 1 fail (baseline); cards 11598 pass / 7 fail (generate-legacy-card-map, baseline); check-types types/engine/cards 0 errors (2026-12-20)
