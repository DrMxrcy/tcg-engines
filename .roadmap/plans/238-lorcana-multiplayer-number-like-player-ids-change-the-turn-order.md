---
id: 238
title: Lorcana multiplayer: number-like player IDs change the turn order
type: bug
version: 0.8.3
status: planned
created: 2026-12-23
---

# 🐛 Plan 238: Lorcana multiplayer: number-like player IDs change the turn order
> Type: bug · Target: v0.8.3

## 🔍 Symptom & Reproduction
- **Severity:** MEDIUM. Found by the 2026-12-22 adversarial review (.roadmap/notes/review-2026-12-22/).
- **Observed:** Seats 10, 9, 8 are played as 10, 8, 9. Order reproduced 2026-12-22.
- **Expected:** Turn order follows the seats for any ID.
- **Repro steps:** Start a 3-player match with player IDs 10, 9 and 8.
- **Repro test:** seat-order-integer-ids.test.ts in .roadmap/notes/review-2026-12-22/; goes in lorcana-engine/src/types/

## 🩺 Root Cause
- **Culprit:** lorcana-engine/src/types/runtime-state.ts:762; pass-turn.ts:486, player-removal.ts:48, leave-game.ts:184
- **Why:** Seat order is read from Object.keys(G.lore), and JavaScript sorts number-like keys first. The app uses two seats and other IDs.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** order after a player leaves changes for normal IDs.

## 🛠️ Checklist
- [ ] Step 1: Add the saved repro test and see it fail
- [ ] Step 2: Read the order from ctx.playerIds through one helper.
- [ ] Step 3: Run the engine, card and adapter suites, types and lint on fivem; no new failures
