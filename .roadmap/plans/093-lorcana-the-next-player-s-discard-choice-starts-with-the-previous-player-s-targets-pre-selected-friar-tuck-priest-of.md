---
id: 93
title: Lorcana: the next player's discard-choice starts with the previous player's targets pre-selected (Friar Tuck - Priest of Nottingham, Search for Clues)
type: bug
version: 0.1.3
status: planned
created: 2026-12-17
foundIn: 77
---

# 🐛 Plan 93: Lorcana: the next player's discard-choice starts with the previous player's targets pre-selected (Friar Tuck - Priest of Nottingham, Search for Clues)
> Type: bug · Target: v0.1.3

## 🔍 Symptom & Reproduction
- **Observed:** BUG-77 diag seed 2029/2087 on ink/app 98a41ff16: after player one chooses, player two's pending discard-choice carries player one's card in resolutionInput.targets and selectionContext.currentSelection, so a human player two sees the opponent's card pre-selected (illegal for them). The bot now copes (BUG-77 B); the engine should start each player's choice empty.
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
