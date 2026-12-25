---
id: 369
title: Lorcana: a player can choose ink they never saw by its real card id
type: bug
version: 0.8.7
status: planned
created: 2026-12-24
---

# 🐛 Plan 369: Lorcana: a player can choose ink they never saw by its real card id
> Type: bug · Target: v0.8.7

## 🔍 Symptom & Reproduction
- **Observed:** Found by the v0.8.6 release review, read in the code. The prompt gives such ink as a slot (plan 352), but an answer that names the card by its instance id is accepted when the guess is right and refused when it is wrong. So a changed client that knows or guesses the ids can pick a known card. Bots and tests answer with real ids today, so the refusal belongs where a player message comes in.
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
