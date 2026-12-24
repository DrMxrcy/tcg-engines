---
id: 238
title: Lorcana multiplayer: number-like player IDs change the turn order
type: bug
version: 0.8.3
status: done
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
  > accepted: 2026-12-24 seats 10, 9, 8 are played as 10, 9, 8.
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 seat-order-integer-ids.test.ts fails on the old engine and passes on 58e0564a5.
- **Fails if:** order after a player leaves changes for normal IDs.

## 🛠️ Checklist
- [x] Step 1: Add the saved repro test and see it fail
  > evidence: Reproduction test seen failing on the old code: seat-order-integer-ids.test.ts fails on the old engine and passes on 58e0564a5. (2026-12-24)
- [x] Step 2: Read the order from ctx.playerIds through one helper.
  > evidence: All turn-order readers use getSeatOrder. Normal player IDs keep the same state and order. (2026-12-24)
- [x] Step 3: Run the engine, card and adapter suites, types and lint on fivem; no new failures
  > evidence: Full run of ink/app b339323fa on fivem 2026-12-24: engine 1902 pass / 0 fail, cards 12051 / 0, server adapter 53 / 0, check-types 0 errors, vp fmt and lint clean. (2026-12-24)

## ⚖️ Rulings

- **Ruling (2026-12-24, agent):** The seat order is stored in G.seatOrder only when number-like player IDs would break key order, instead of reading ctx.playerIds everywhere, so normal matches keep the same state.
