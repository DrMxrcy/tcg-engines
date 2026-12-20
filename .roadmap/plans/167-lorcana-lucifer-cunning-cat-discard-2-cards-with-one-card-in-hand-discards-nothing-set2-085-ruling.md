---
id: 167
title: Lorcana: Lucifer - Cunning Cat "discard 2 cards" with one card in hand discards nothing (set2-085 ruling)
type: bug
version: 0.4.0
status: planned
created: 2026-12-19
---

# 🐛 Plan 167: Lorcana: Lucifer - Cunning Cat "discard 2 cards" with one card in hand discards nothing (set2-085 ruling)
> Type: bug · Target: v0.4.0

## 🔍 Symptom & Reproduction
- **Observed:** Ruling: the opponent may choose to discard 2 cards with only 1 in hand and discards that card. Engine discards nothing. Skipped test: 002/characters/085-lucifer-cunning-cat.test.ts:66 (found in CHORE-121)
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
