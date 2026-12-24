---
id: 350
title: Lorcana: after a skipped turn the next player cannot undo to the start of their turn
type: bug
version: 0.8.5
status: done
created: 2026-12-24
foundIn: 314
---

# 🐛 Plan 350: Lorcana: after a skipped turn the next player cannot undo to the start of their turn
> Type: bug · Target: v0.8.5

## 🔍 Symptom & Reproduction
- **Observed:** Found by the v0.8.5 release review. The clock reset after a skip forgets where the turn started, so undo to turn start is missing for the whole turn. Undo of one move works.
- **Expected:** The next player can undo to the start of their turn after their first move.
- **Repro steps:** Let a turn pass, reset the clock of the player who was skipped, make a move as the next player and ask canUndoToTurnStart.

## 🩺 Root Cause
- **Culprit:** core/engine/server-engine.ts, resetPlayerTimeAfterSkip.
- **Why:** plan 314 cleared the start of the turn together with the undo history, also when a new turn had just started.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-24 bun test on fivem at ink/app 3682057ca: the timeout tests pass
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 lorcana-server-engine.timeout.test.ts: 1 fail at e78bcd69e, 0 fail at 3682057ca
- **Fails if:** an undo brings the old clock back

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: lorcana-server-engine.timeout.test.ts: 1 fail at e78bcd69e (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: the timeout tests pass at 3682057ca (2026-12-24)
- [x] Step 3: Verify suite is green
  > evidence: fivem at ink/app 3682057ca: engine 2035 pass, cards 12290, server adapter 59, interaction 61, types 78, simulator 1621, 0 fail. Reviewed by an independent verifier (different model), no regression found. (2026-12-24)
