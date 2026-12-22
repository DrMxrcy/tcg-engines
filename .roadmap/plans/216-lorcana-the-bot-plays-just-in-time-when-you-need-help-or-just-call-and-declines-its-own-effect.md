---
id: 216
title: Lorcana: the bot plays Just in Time, When You Need Help or Just Call and declines its own effect
type: bug
version: 0.8.0
status: planned
created: 2026-12-22
foundIn: 209
---

# 🐛 Plan 216: Lorcana: the bot plays Just in Time, When You Need Help or Just Call and declines its own effect
> Type: bug · Target: v0.8.0

## 🔍 Symptom & Reproduction
- **Observed:** Older than v0.7.0, traced by the Fable review, not reproduced. playCard candidates with resolveOptional false sort before the accepted ones in every strategy, so the bot discards the action for nothing. The deck-aware level-score rule of plan 209 covers only resolveBag and resolveEffect.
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
