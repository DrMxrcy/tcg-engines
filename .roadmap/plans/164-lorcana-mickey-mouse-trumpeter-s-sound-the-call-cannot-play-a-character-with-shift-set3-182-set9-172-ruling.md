---
id: 164
title: Lorcana: Mickey Mouse - Trumpeter's Sound the Call cannot play a character with Shift (set3-182, set9-172 ruling)
type: bug
version: 0.4.0
status: planned
created: 2026-12-19
---

# 🐛 Plan 164: Lorcana: Mickey Mouse - Trumpeter's Sound the Call cannot play a character with Shift (set3-182, set9-172 ruling)
> Type: bug · Target: v0.4.0

## 🔍 Symptom & Reproduction
- **Observed:** Ruling: the free play may use Shift. Engine rejects the Shift base (INVALID_ACTION_TARGET); the play-card effect has no playMethod, so only a normal free play exists. Skipped tests: 003/characters/182-mickey-mouse-trumpeter.test.ts:151, 009/characters/172-mickey-mouse-trumpeter.test.ts:80 (found in CHORE-121)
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
