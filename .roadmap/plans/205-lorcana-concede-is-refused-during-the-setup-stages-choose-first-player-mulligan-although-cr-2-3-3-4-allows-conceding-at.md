---
id: 205
title: Lorcana: concede is refused during the setup stages (choose first player, mulligan), although CR 2.3.3.4 allows conceding at any point including Setup
type: bug
version: 0.6.0
status: planned
created: 2026-12-20
foundIn: 203
---

# 🐛 Plan 205: Lorcana: concede is refused during the setup stages (choose first player, mulligan), although CR 2.3.3.4 allows conceding at any point including Setup
> Type: bug · Target: v0.6.0

## 🔍 Symptom & Reproduction
- **Observed:** v0.5.0 BUG-203 lane: runtime-flow-config.ts lists only chooseWhoGoesFirst / alterHand plus forfeitGame as valid moves in the setup phases, so concede is rejected there. Enabling it changes 2-player setup move lists and the server concede fallback; the leave path (leave-during-setup.ts) already handles it.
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

## ⚖️ Rulings

- **Ruling (2026-12-21, engine):** Concede during setup (CR 2.3.3.4): allowed in choose-first-player and mulligan; 2 players: the other player wins; 3-4 players: the player leaves through the BUG-203 setup path. getAvailableMoves now lists concede in setup.
