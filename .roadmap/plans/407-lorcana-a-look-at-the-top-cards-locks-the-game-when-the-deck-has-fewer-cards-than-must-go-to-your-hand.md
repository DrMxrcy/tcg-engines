---
id: 407
title: Lorcana: a look at the top cards locks the game when the deck has fewer cards than must go to your hand
type: bug
version: 0.8.11
status: planned
created: 2026-12-31
foundIn: 384
---

# 🐛 Plan 407: Lorcana: a look at the top cards locks the game when the deck has fewer cards than must go to your hand
> Type: bug · Target: v0.8.11

## 🔍 Symptom & Reproduction
- **Observed:** Random game 50039 (4 players) on ink/app and on v0.8.10: Dig a Little Deeper with 1 card in the deck. "Look at the top 7 cards of your deck. Put 2 into your hand" asks for 2 of the 1 looked-at card, so every answer is refused and the game cannot go on. A player does as much as possible (CR 1.2.3 / 6.1.5): the 1 card goes to the hand.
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
