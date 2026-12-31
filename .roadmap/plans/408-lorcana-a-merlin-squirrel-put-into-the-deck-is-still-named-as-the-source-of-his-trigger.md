---
id: 408
title: Lorcana: a Merlin - Squirrel put into the deck is still named as the source of his trigger
type: bug
version: 0.8.12
status: planned
created: 2026-12-31
---

# 🐛 Plan 408: Lorcana: a Merlin - Squirrel put into the deck is still named as the source of his trigger
> Type: bug · Target: v0.8.12

## 🔍 Symptom & Reproduction
- **Observed:** Random game 90363 (REAL_CARD_FROM=90363 REAL_CARD_GAMES=1, 2 players): the board of player one names their own Merlin - Squirrel (002/54) by his real id as the source of a trigger while he is in their deck. Same result on aedd75d77 (v0.8.10), so it is not new in v0.8.11.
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
