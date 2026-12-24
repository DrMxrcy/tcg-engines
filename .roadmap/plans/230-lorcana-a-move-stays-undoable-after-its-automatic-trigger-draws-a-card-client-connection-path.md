---
id: 230
title: Lorcana: a move stays undoable after its automatic trigger draws a card (client connection path)
type: bug
version: 0.8.3
status: done
created: 2026-12-23
---

# 🐛 Plan 230: Lorcana: a move stays undoable after its automatic trigger draws a card (client connection path)
> Type: bug · Target: v0.8.3

## 🔍 Symptom & Reproduction
- **Severity:** MEDIUM. Found by the 2026-12-22 adversarial review (.roadmap/notes/review-2026-12-22/).
- **Observed:** canUndo is true after the drawn card was seen. Reproduced 2026-12-22.
- **Expected:** A barrier raised by any drained command blocks undo.
- **Repro steps:** Over a connection, play a character with a mandatory draw trigger.
- **Repro test:** undo-autodrain-draw-barrier.test.ts in .roadmap/notes/review-2026-12-22/; goes in lorcana-engine/src/testing/

## 🩺 Root Cause
- **Culprit:** lorcana-engine/src/core/engine/server-engine.ts:241-267
- **Why:** Only the first command's undoable flag is recorded. No use of this path was found in the app.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-24 eaa5c6bb1: canUndo is false after a play whose automatic trigger drew a card
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 undo-autodrain-draw-barrier.test.ts: canUndo true on the old code (expected false); 2 pass on eaa5c6bb1, including that a play with a harmless trigger is still undoable
- **Fails if:** moves without a barrier stop being undoable.

## 🛠️ Checklist
- [x] Step 1: Add the saved repro test and see it fail
  > evidence: Saved repro added; fails on the old code (2026-12-24)
- [x] Step 2: Return the barrier from the post-process hook and combine it.
  > evidence: eaa5c6bb1: the drain returns whether everything it did can be undone, combined with the move itself. Self-review: spec and quality pass (2026-12-24)
- [x] Step 3: Run the engine, card and adapter suites, types and lint on fivem; no new failures
  > evidence: fivem on ink/app eaa5c6bb1: engine 1884 pass 0 fail, cards 12050 pass 0 fail, adapter 52 pass 0 fail, types 0 errors, format clean, lint clean except one older warning in lorcana-server.ts (2026-12-24)
