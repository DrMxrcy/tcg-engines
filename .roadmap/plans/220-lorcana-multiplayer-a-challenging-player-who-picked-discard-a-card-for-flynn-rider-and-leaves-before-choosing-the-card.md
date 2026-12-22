---
id: 220
title: Lorcana multiplayer: a challenging player who picked "discard a card" for Flynn Rider and leaves before choosing the card leaves Flynn's player with no lore
type: bug
version: 0.9.0
status: planned
created: 2026-12-22
foundIn: 218
---

# 🐛 Plan 220: Lorcana multiplayer: a challenging player who picked "discard a card" for Flynn Rider and leaves before choosing the card leaves Flynn's player with no lore
> Type: bug · Target: v0.9.0

## 🔍 Symptom & Reproduction
- **Observed:** 3-4 players. The open prompt is then a discard choice, not the "unless" choice, so it is skipped and the 2 lore are not given. Leaving one step earlier gives 2 lore. Traced by the Fable review of plan 218, not reproduced.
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
