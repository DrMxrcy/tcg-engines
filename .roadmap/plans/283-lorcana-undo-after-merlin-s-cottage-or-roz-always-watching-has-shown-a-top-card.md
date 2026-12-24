---
id: 283
title: Lorcana: undo after Merlin's Cottage or Roz - Always Watching has shown a top card
type: bug
version: 0.8.4
status: done
created: 2026-12-24
---

# 🐛 Plan 283: Lorcana: undo after Merlin's Cottage or Roz - Always Watching has shown a top card
> Type: bug · Target: v0.8.4

## 🔍 Symptom & Reproduction
- **Observed:** Found by the 2026-12-24 bug hunt (hidden information), reproduced on fivem at ink/app 890e74980; paths under lorcana-engine/src. HIGH. Play the card, see the top cards, undo; canUndo stays true, also for a later move that uncovers the next card (CR 1.7.6.2). The faceup top card is computed only when the board is projected (project-board.ts:575), so no undo barrier is set (zone-operations.ts:200-222).
- **Expected:** A move that turns a card faceup cannot be undone (CR 1.7.6.2). A move that shows nothing new still can.
- **Repro steps:** Play Merlin's Cottage and ask canUndo; or, with the Cottage in play, make a move that takes the top card of the deck.

## 🩺 Root Cause
- **Culprit:** runtime-game/definition.ts and project-board.ts
- **Why:** The faceup top card is worked out when the board is drawn, so the move that uncovered it never set the undo barrier.

## ✅ Acceptance
- **Passes when:** canUndo is false after either move and stays true after a quest that shows nothing new
  > accepted: 2026-12-24 6af9acab7: canUndo is false once a new faceup deck top has shown
- **Passes when:** the new tests for Merlin's Cottage fail on the old code and pass on the fix
  > accepted: 2026-12-24 2 of the 3 new Merlin's Cottage tests fail on the old code (the third is a guard), all pass on the fix
- **Fails if:** moves that show nothing lose their undo

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: Merlin's Cottage undo tests, 2 first failing (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: ink/app 6af9acab7 (2026-12-24)
- [x] Step 3: Verify suite is green
  > evidence: bld84 (fivem) at 35bdfceb1: types clean, lorcana-engine 1913/0, lorcana-cards 12146/0, lorcana-server-adapter 54/0, fmt and lint clean (2026-12-24)
