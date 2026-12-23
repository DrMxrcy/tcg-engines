---
id: 230
title: Lorcana: a move stays undoable after its automatic trigger draws a card (client connection path)
type: bug
version: 0.8.3
status: planned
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
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** moves without a barrier stop being undoable.

## 🛠️ Checklist
- [ ] Step 1: Add the saved repro test and see it fail
- [ ] Step 2: Return the barrier from the post-process hook and combine it.
- [ ] Step 3: Run the engine, card and adapter suites, types and lint on fivem; no new failures
