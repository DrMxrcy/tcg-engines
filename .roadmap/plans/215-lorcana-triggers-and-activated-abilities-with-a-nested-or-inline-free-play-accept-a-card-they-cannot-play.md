---
id: 215
title: Lorcana: triggers and activated abilities with a nested or inline free play accept a card they cannot play
type: bug
version: 0.8.0
status: planned
created: 2026-12-22
foundIn: 209
---

# 🐛 Plan 215: Lorcana: triggers and activated abilities with a nested or inline free play accept a card they cannot play
> Type: bug · Target: v0.8.0

## 🔍 Symptom & Reproduction
- **Observed:** Older than v0.7.0, traced by the Fable review, not reproduced. Prince John - Gold Lover activated with an item costing 6 or more exerts and plays nothing (his test asserts success). Lady Tremaine - Sinister Socialite accepts an action costing 6 or more from the trigger. Woody - Helping a Friend and Buzz Lightyear - Providing Cover look open the same way (inferred). Only a top-level or optional play-card reaches validatePlayCardEffectSelection in resolve-bag.ts, and activate-ability.ts never calls it.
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
