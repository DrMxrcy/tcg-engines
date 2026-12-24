---
id: 342
title: Lorcana: Sisu - Uniting Dragon can keep a Dragon out of hand and does not reveal the card to everyone
type: bug
version: 0.8.6
status: planned
created: 2026-12-24
foundIn: 301
---

# 🐛 Plan 342: Lorcana: Sisu - Uniting Dragon can keep a Dragon out of hand and does not reveal the card to everyone
> Type: bug · Target: v0.8.6

## 🔍 Symptom & Reproduction
- **Observed:** Read in the card data, not reproduced. The text says reveal the top card and put a Dragon into your hand. The scry has min 0 for the hand and no reveal to all players. Check the other cards that reveal the top card through a scry.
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
