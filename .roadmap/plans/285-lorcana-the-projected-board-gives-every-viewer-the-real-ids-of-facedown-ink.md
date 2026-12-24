---
id: 285
title: Lorcana: the projected board gives every viewer the real ids of facedown ink
type: bug
version: 0.8.4
status: planned
created: 2026-12-24
---

# 🐛 Plan 285: Lorcana: the projected board gives every viewer the real ids of facedown ink
> Type: bug · Target: v0.8.4

## 🔍 Symptom & Reproduction
- **Observed:** Found by the 2026-12-24 bug hunt (hidden information), reproduced on fivem at ink/app 890e74980; paths under lorcana-engine/src. project-board.ts:737 passes rawCardId, and cardsMaps names the card (CR 7.5.4). Plan 229 accepted an id, plan 260 treats it as identifying. The app re-keys these slots. The same holds for facedown cards in limbo.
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
