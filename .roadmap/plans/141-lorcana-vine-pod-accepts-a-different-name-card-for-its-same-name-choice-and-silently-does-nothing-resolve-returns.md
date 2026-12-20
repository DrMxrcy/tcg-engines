---
id: 141
title: Lorcana: Vine Pod accepts a different-name card for its same-name choice and silently does nothing (resolve returns success)
type: bug
version: 0.4.0
status: planned
created: 2026-12-19
---

# 🐛 Plan 141: Lorcana: Vine Pod accepts a different-name card for its same-name choice and silently does nothing (resolve returns success)
> Type: bug · Target: v0.4.0

## 🔍 Symptom & Reproduction
- **Observed:** Found by the CHORE-75 card-test fix round on ink/app stack: 013/items/107-vine-pod.test.ts:81-100, resolving with a card of a different name returns a successful command, no effect, card stays in hand. Should be rejected as an illegal choice. Same lenient pattern as composed-effect-resolver skipping non-candidate targets (see BUG-134 review).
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
