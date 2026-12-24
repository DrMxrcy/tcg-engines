---
id: 281
title: Lorcana: undo on the server path reverts only the automatic trigger, not the move
type: bug
version: 0.8.4
status: done
created: 2026-12-24
---

# 🐛 Plan 281: Lorcana: undo on the server path reverts only the automatic trigger, not the move
> Type: bug · Target: v0.8.4

## 🔍 Symptom & Reproduction
- **Observed:** Found by the 2026-12-24 bug hunt (rules interactions), reproduced on fivem at ink/app 890e74980. Quest with Elsa - Trusted Sister through server.dispatch, then undo: the quest stays and the trigger is back in the bag; a second undo reverts the quest. The client path undoes both at once. lorcana-engine-base.ts:1402-1405 runs the automatic triggers as separate commands with their own undo entries. The app uses this path (dispatch-record.ts, read only).
- **Expected:** One undo takes back the move together with the triggers the engine resolved by itself, on the server path as on the client path.
- **Repro steps:** Quest with Elsa - Trusted Sister through server.dispatch, then undo once: the quest stays and its trigger is back in the bag.

## 🩺 Root Cause
- **Culprit:** lorcana-engine-base.ts ran the automatic triggers as separate commands, and server-engine.ts recorded an undo entry for each.
- **Why:** The client path folds them in postProcessClientCommand; the dispatch path had no such step.

## ✅ Acceptance
- **Passes when:** one undo restores the state before the move, also when an opponent's trigger resolved, and the undo entry names the move and its own state ID
  > accepted: 2026-12-24 Both dispatch tests fail on the old code and pass on da5ea1d44; focused engine run 572 pass 0 fail, simulator undo 17 pass 0 fail
- **Passes when:** undo-triggered-ability.test.ts: both dispatch tests fail on the old code and pass on the fix
  > accepted: 2026-12-24 fivem ~/bld84 at ink/app 147b47e98: types clean, engine 1916 pass 0 fail, cards 12187 pass 0 fail, server adapter 54 pass 0 fail, format and lint clean
- **Fails if:** undo to turn start or the existing undo tests break

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: Two dispatch tests written first and failing on the old code (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: ink/app da5ea1d44: ServerEngine.extendUndoStep keeps a move and its automatic triggers in one undo step (2026-12-24)
- [x] Step 3: Verify suite is green
  > evidence: fivem ~/bld84 at ink/app 147b47e98: types clean, engine 1916 pass 0 fail, cards 12187 pass 0 fail, server adapter 54 pass 0 fail, format and lint clean (2026-12-24)
