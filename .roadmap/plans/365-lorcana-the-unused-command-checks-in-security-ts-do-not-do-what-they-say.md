---
id: 365
title: Lorcana: the unused command checks in security.ts do not do what they say
type: bug
version: 0.8.7
status: planned
created: 2026-12-24
---

# 🐛 Plan 365: Lorcana: the unused command checks in security.ts do not do what they say
> Type: bug · Target: v0.8.7

## 🔍 Symptom & Reproduction
- **Observed:** Plan 325, review finding 26, reproduced: allowedMoveNames is never checked, a "__proto__" key sets the prototype of the cleaned copy, and the rate limiter keeps every player it has seen (5,000 of 5,000). Nothing uses these classes; decide whether to remove or repair them.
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
