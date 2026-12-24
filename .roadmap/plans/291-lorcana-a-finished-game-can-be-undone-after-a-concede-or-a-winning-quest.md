---
id: 291
title: Lorcana: a finished game can be undone after a concede or a winning quest
type: bug
version: 0.8.5
status: done
created: 2026-12-24
---

# 🐛 Plan 291: Lorcana: a finished game can be undone after a concede or a winning quest
> Type: bug · Target: v0.8.5

## 🔍 Symptom & Reproduction
- **Observed:** Adversarial review of 2026-12-24, finding 7 ([triage](../notes/2026-12-24-adversarial-review-890e74980-triage.md)). Read in the code at ink/app 35bdfceb1, not reproduced yet; paths under lorcana-engine/src unless noted. server-engine.ts canUndo and canUndoToTurnStart never look at the end of the game, and match-runtime.commands.ts:319 sets undoable from the barrier alone.
- **Expected:** No undo, by step or to the start of the turn, once the game has ended.
- **Repro steps:** Win by questing, or concede, then ask canUndo and undo.

## 🩺 Root Cause
- **Culprit:** server-engine.ts canUndo, canUndoToTurnStart; match-runtime.commands.ts:319.
- **Why:** The undo checks looked at the barrier of the last move only, never at the end of the game.

## ✅ Acceptance
- **Passes when:** canUndo and canUndoToTurnStart are false and undo is refused after a win, a concede and a forfeit
  > accepted: 2026-12-24 bun test of the item's test files on fivem: 3 fail on the v0.8.4 code (24716f4c5), 4 pass and 0 fail at ink/app e78bcd69e
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 bun test of the item's test files on fivem: 3 fail on the v0.8.4 code (24716f4c5), 4 pass and 0 fail at ink/app e78bcd69e
- **Fails if:** a concede in a 3 or 4 player game that goes on blocks undo for the players left

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test; if the bug does not reproduce, record that with the test and stop
  > evidence: bun test of the item's test files on fivem: 3 fail on the v0.8.4 code (24716f4c5), 4 pass and 0 fail at ink/app e78bcd69e (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: bun test of the item's test files on fivem: 3 fail on the v0.8.4 code (24716f4c5), 4 pass and 0 fail at ink/app e78bcd69e (2026-12-24)
- [x] Step 3: Verify the engine, card and adapter suites and check-types are green on fivem
  > evidence: fivem at ink/app e78bcd69e: engine 2027 pass, cards 12287, server adapter 58, interaction 61, types 78, simulator 1620, 0 fail; check-types clean. Self-reviewed for spec and quality; the high-risk plans also had one independent review by a different model. (2026-12-24)
