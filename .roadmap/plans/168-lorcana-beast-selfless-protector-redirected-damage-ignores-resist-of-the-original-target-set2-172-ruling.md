---
id: 168
title: Lorcana: Beast - Selfless Protector redirected damage ignores Resist of the original target (set2-172 ruling)
type: bug
version: 0.4.0
status: planned
created: 2026-12-19
---

# 🐛 Plan 168: Lorcana: Beast - Selfless Protector redirected damage ignores Resist of the original target (set2-172 ruling)
> Type: bug · Target: v0.4.0

## 🔍 Symptom & Reproduction
- **Observed:** Ruling example with The Prince's Resist +1: damage is reduced before Beast takes it. Engine puts 2 on Beast; Flounder still takes 2. Skipped test: 002/characters/172-beast-selfless-protector.test.ts:121 (found in CHORE-121)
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
