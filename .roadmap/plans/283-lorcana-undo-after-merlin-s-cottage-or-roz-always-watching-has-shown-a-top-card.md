---
id: 283
title: Lorcana: undo after Merlin's Cottage or Roz - Always Watching has shown a top card
type: bug
version: 0.8.4
status: planned
created: 2026-12-24
---

# 🐛 Plan 283: Lorcana: undo after Merlin's Cottage or Roz - Always Watching has shown a top card
> Type: bug · Target: v0.8.4

## 🔍 Symptom & Reproduction
- **Observed:** Found by the 2026-12-24 bug hunt (hidden information), reproduced on fivem at ink/app 890e74980; paths under lorcana-engine/src. HIGH. Play the card, see the top cards, undo; canUndo stays true, also for a later move that uncovers the next card (CR 1.7.6.2). The faceup top card is computed only when the board is projected (project-board.ts:575), so no undo barrier is set (zone-operations.ts:200-222).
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
