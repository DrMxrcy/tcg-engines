---
id: 281
title: Lorcana: undo on the server path reverts only the automatic trigger, not the move
type: bug
version: 0.8.4
status: planned
created: 2026-12-24
---

# 🐛 Plan 281: Lorcana: undo on the server path reverts only the automatic trigger, not the move
> Type: bug · Target: v0.8.4

## 🔍 Symptom & Reproduction
- **Observed:** Found by the 2026-12-24 bug hunt (rules interactions), reproduced on fivem at ink/app 890e74980. Quest with Elsa - Trusted Sister through server.dispatch, then undo: the quest stays and the trigger is back in the bag; a second undo reverts the quest. The client path undoes both at once. lorcana-engine-base.ts:1402-1405 runs the automatic triggers as separate commands with their own undo entries. The app uses this path (dispatch-record.ts, read only).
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
