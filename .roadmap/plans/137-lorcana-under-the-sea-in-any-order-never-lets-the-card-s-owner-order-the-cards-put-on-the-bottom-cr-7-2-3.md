---
id: 137
title: Lorcana: Under the Sea "in any order" never lets the card's owner order the cards put on the bottom (CR 7.2.3)
type: bug
version: 0.4.0
status: planned
created: 2026-12-19
foundIn: 126
---

# 🐛 Plan 137: Lorcana: Under the Sea "in any order" never lets the card's owner order the cards put on the bottom (CR 7.2.3)
> Type: bug · Target: v0.4.0

## 🔍 Symptom & Reproduction
- **Observed:** CHORE-126 probe C126-B: P1 plays Under the Sea; P2's two characters with 2 {S} or less go to the deck bottom with 0 pending ordering choices. composed-effect-resolver.ts:1285-1287 skips the ordering prompt for "all" targets; card data 009/actions/097-under-the-sea.ts:55 says orderBy "controller" (CR 7.2.3 example: the owner orders). Low impact.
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
