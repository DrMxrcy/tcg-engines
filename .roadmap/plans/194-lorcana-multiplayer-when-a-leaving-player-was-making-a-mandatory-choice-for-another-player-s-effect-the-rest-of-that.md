---
id: 194
title: Lorcana multiplayer: when a leaving player was making a mandatory choice for another player's effect, the rest of that effect is dropped
type: bug
version: 0.5.0
status: planned
created: 2026-12-20
---

# 🐛 Plan 194: Lorcana multiplayer: when a leaving player was making a mandatory choice for another player's effect, the rest of that effect is dropped
> Type: bug · Target: v0.5.0

## 🔍 Symptom & Reproduction
- **Observed:** Found by the FEAT-144 re-review (probe D on fivem): P1 plays "for each opponent: choice (chooser opponent), then gain 3 lore"; P2 concedes while choosing. leave-game.ts voidPendingChoicesOf answers with nothing, the mandatory choice re-suspends 20 times, then dropPendingChoicesOf discards the continuation: P3 is never asked and P1 gains 0 lore. Also writes up to 20 resolve log lines. Expected: skip the leaver's choice and continue the controller's effect (P3 still chooses, P1 still gains 3).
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
