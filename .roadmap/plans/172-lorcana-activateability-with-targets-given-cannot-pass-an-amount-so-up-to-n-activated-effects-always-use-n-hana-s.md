---
id: 172
title: Lorcana: activateAbility with targets given cannot pass an amount, so "up to N" activated effects always use N (Hana's Inkcaster, Rapunzel - Sunshine, Miracle Candle)
type: bug
version: 0.4.0
status: planned
created: 2026-12-20
---

# 🐛 Plan 172: Lorcana: activateAbility with targets given cannot pass an amount, so "up to N" activated effects always use N (Hana's Inkcaster, Rapunzel - Sunshine, Miracle Candle)
> Type: bug · Target: v0.4.0

## 🔍 Symptom & Reproduction
- **Observed:** Found in BUG-140 lane: choosing fewer works only when the target is picked at resolution; ActivateAbilityExecutionOptions has no amount (lorcana-engine-base.ts, runtime-move-params.ts, activate-ability.ts). Public API change.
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
