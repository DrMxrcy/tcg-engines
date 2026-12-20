---
id: 186
title: Lorcana: damage redirected to Beast - Selfless Protector checks damage restrictions on different cards in challenges and effects
type: bug
version: 0.5.0
status: planned
created: 2026-12-20
---

# 🐛 Plan 186: Lorcana: damage redirected to Beast - Selfless Protector checks damage restrictions on different cards in challenges and effects
> Type: bug · Target: v0.5.0

## 🔍 Symptom & Reproduction
- **Observed:** Found in the v0.4.0 review: the challenge path (BUG-178) checks cant-be-dealt-damage / takes-no-damage-from-challenges on the original target only; the effect path (deal-damage-effect.ts ~110-127) checks the final target (Beast) even for put counters. Settle from the rules which card the restriction applies to, then make both paths agree.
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
