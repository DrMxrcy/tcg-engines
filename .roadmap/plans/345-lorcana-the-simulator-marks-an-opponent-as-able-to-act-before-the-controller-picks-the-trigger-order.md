---
id: 345
title: Lorcana: the simulator marks an opponent as able to act before the controller picks the trigger order
type: bug
version: 0.8.6
status: done
created: 2026-12-24
foundIn: 290
---

# 🐛 Plan 345: Lorcana: the simulator marks an opponent as able to act before the controller picks the trigger order
> Type: bug · Target: v0.8.6

## 🔍 Symptom & Reproduction
- **Observed:** Found by the independent review of v0.8.5, not reproduced. lorcana-simulator game-context.svelte.ts:6466-6474 still shows the choosing opponent as able to act while the engine refuses the move until the controller has picked (CR 7.7.4).
- **Expected:** Only the player the engine will accept is shown as able to act (CR 7.7.4).
- **Repro steps:** Two triggers of the active player, one of which an opponent chooses for; look at the opponent before the active player picks the order.

## 🩺 Root Cause
- **Culprit:** game-context.svelte.ts isLocallyActionable, and the projected board, which did not say who resolves next.
- **Why:** The simulator looked only at the chooser of a trigger, not at the player whose turn it is to pick from the bag. The board now carries bagResolverId.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-24 the opponent is shown as able to act only when the engine accepts the answer
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 the test fails on the old code and passes on the fix; bag-chooser-order.test.ts checks bagResolverId
- **Fails if:** a chooser can't act on the last trigger that waits for them.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: game-context.mobile-actions.test.ts "lets the choosing opponent act only on the last trigger" fails on the old code (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: commit e14c888ff: the board names the player who resolves next (bagResolverId) and the simulator uses it (2026-12-24)
- [x] Step 3: Verify suite is green
  > evidence: suites on fivem at ink/app 224855f6f: engine 2066 pass, cards 12302, server adapter 60, interaction 61, types 78, 0 fail; simulator 1623 pass, 0 fail; type checks clean on every commit (2026-12-24)
