---
id: 177
title: Lorcana: classifications granted by activated or temporary effects (Detective's Badge, Magical Hunny Staff) are not seen by static abilities that filter on a classification
type: bug
version: 0.4.0
status: planned
created: 2026-12-20
---

# 🐛 Plan 177: Lorcana: classifications granted by activated or temporary effects (Detective's Badge, Magical Hunny Staff) are not seen by static abilities that filter on a classification
> Type: bug · Target: v0.4.0

## 🔍 Symptom & Reproduction
- **Observed:** Found in the BUG-139 re-review: only static grant-classification entries reach the static-effect registry; activated/temporary grants never enter it. Also noted (low, unmeasured): planner isDefenderUnchallengeableForAttacker fetches the committed-state registry per attacker/defender pair (planner.ts:2933); hoist out of the loop if profiling shows cost.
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
- [ ] Step 3: Verify suite is green
