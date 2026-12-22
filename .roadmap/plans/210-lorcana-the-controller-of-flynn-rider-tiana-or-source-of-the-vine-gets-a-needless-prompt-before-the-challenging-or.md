---
id: 210
title: Lorcana: the controller of Flynn Rider, Tiana or Source of the Vine gets a needless prompt before the challenging or current player chooses
type: bug
version: 0.7.0
status: done
created: 2026-12-22
foundIn: 157
bugsFound: 218
---

# 🐛 Plan 210: Lorcana: the controller of Flynn Rider, Tiana or Source of the Vine gets a needless prompt before the challenging or current player chooses
> Type: bug · Target: v0.7.0

## 🔍 Symptom & Reproduction
- **Observed:** App report on 0.5.0, confirmed at ink/app 161274836: hasOpponentChosenEffect and hasDeferredNonControllerDecision do not know CHALLENGING_PLAYER or CURRENT_TURN, so the trigger waits in the bag for a controller with nothing to decide.
- **Expected:** The player who decides is asked at once. The controller is asked only when there are several triggers to order, or when the current player is the controller.
- **Repro steps:** On a server, dispatch a challenge into an exerted Flynn Rider - Breaking and Entering or Tiana - Restaurant Owner, or a quest against Source of the Vine; the trigger waits in the bag for its controller (`lorcana-engine-base.auto-resolve-bag.test.ts`).

## 🩺 Root Cause
- **Culprit:** `hasOpponentChosenEffect` in `lorcana-engine-base.ts`.
- **Why:** It knew only the opponent choosers, not `CHALLENGING_PLAYER` (always an opponent) or `CURRENT_TURN` (an opponent on their turn). The fix acts where moves are dispatched on the server, as the app does. A single player's client and the bot step (acting-player scope) still leave another seat's trigger to that seat, by design, so the card tests keep that click.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-22 three server-dispatch tests in lorcana-engine-base.auto-resolve-bag.test.ts fail before, pass after; final gate on ink/app e0428a6c9 (fivem): engine 1874 pass/1 known fail, cards 11945 pass/7 known fail, adapter 52 pass, types clean; 2-player 1 of 200 games plays differently, 3/4-seat 500 of 500 games won without issues
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-22 three server-dispatch tests in lorcana-engine-base.auto-resolve-bag.test.ts fail before, pass after
- **Fails if:** a controller who has a real decision loses the prompt.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: three server-dispatch tests in lorcana-engine-base.auto-resolve-bag.test.ts fail before, pass after (2026-12-22)
- [x] Step 2: Apply the fix
  > evidence: 56295b7b2; independent verifier confirmed no controller decision is skipped (2026-12-22)
- [x] Step 3: Verify suite is green
  > evidence: final gate on ink/app e0428a6c9 (fivem): engine 1874 pass/1 known fail, cards 11945 pass/7 known fail, adapter 52 pass, types clean; 2-player 1 of 200 games plays differently, 3/4-seat 500 of 500 games won without issues (2026-12-22)
