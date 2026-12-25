---
id: 371
title: Lorcana: the search bot counts the lore of a player who left
type: bug
version: 0.8.8
status: planned
created: 2026-12-24
---

# 🐛 Plan 371: Lorcana: the search bot counts the lore of a player who left
> Type: bug · Target: v0.8.8

## 🔍 Symptom & Reproduction
- **Observed:** Found by the v0.8.7 review, read in the code. automation/ismcts-policy.ts scorePlayout takes the highest lore of all other players, and a player who left (CR 9.2.3) keeps their lore. So with 3 or 4 players every unfinished playout is scored against a player who is out.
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
