---
id: 218
title: Lorcana multiplayer: a Flynn Rider, Tiana or Source of the Vine trigger still waiting when the deciding player leaves asks the removed player, and the game is stuck
type: bug
version: 0.8.0
status: planned
created: 2026-12-22
foundIn: 210
---

# 🐛 Plan 218: Lorcana multiplayer: a Flynn Rider, Tiana or Source of the Vine trigger still waiting when the deciding player leaves asks the removed player, and the game is stuck
> Type: bug · Target: v0.8.0

## 🔍 Symptom & Reproduction
- **Observed:** Older than v0.7.0, traced by the Fable review, not reproduced. 3 players: player 1 quests, players 2 and 3 each control Source of the Vine, player 1 concedes with both triggers waiting. The next resolve queues a choice for player 1, who has left; nobody else may answer and the turn cannot be passed. No chooser lookup or enqueue checks removedPlayers.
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
