---
id: 411
title: Lorcana: the challenge preview shows damage on the defender that Beast takes
type: bug
version: 0.8.12
status: planned
created: 2026-12-31
---

# 🐛 Plan 411: Lorcana: the challenge preview shows damage on the defender that Beast takes
> Type: bug · Target: v0.8.12

## 🔍 Symptom & Reproduction
- **Observed:** Release review of v0.8.11, by reading, not reproduced yet: computeChallengeDamageResult in challenge-rules.ts keeps the amount and drops the new target, so the preview puts redirected damage on the first defender. The challenge itself puts it on Beast. The same in v0.8.10.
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
