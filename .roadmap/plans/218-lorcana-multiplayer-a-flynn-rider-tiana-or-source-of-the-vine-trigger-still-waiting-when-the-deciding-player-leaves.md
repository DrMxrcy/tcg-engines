---
id: 218
title: Lorcana multiplayer: a Flynn Rider, Tiana or Source of the Vine trigger still waiting when the deciding player leaves asks the removed player, and the game is stuck
type: bug
version: 0.8.0
status: done
created: 2026-12-22
foundIn: 210
bugsFound: 220
---

# 🐛 Plan 218: Lorcana multiplayer: a Flynn Rider, Tiana or Source of the Vine trigger still waiting when the deciding player leaves asks the removed player, and the game is stuck
> Type: bug · Target: v0.8.0

## 🔍 Symptom & Reproduction
- **Observed:** Older than v0.7.0, traced by the Fable review, not reproduced. 3 players: player 1 quests, players 2 and 3 each control Source of the Vine, player 1 concedes with both triggers waiting. The next resolve queues a choice for player 1, who has left; nobody else may answer and the turn cannot be passed. No chooser lookup or enqueue checks removedPlayers.
- **Expected:** The step of a player who left does what happens without them ("unless their player pays": they do not), or nothing, and the game goes on.
- **Repro steps:** Three players: player 1 quests into two Source of the Vine, then concedes with both triggers waiting; the same for Flynn Rider, Tiana and Hades - Looking for a Deal with the prompt already open (three-player card tests).

## 🩺 Root Cause
- **Culprit:** `suspendActionEffect` and the `or` choice in `composed-effect-resolver.ts`; `skipPendingStep` in `leave-game.ts`.
- **Why:** Nothing checked whether the chooser had left. Leaving before and during the prompt now give the same result.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-22 three-player tests of Source of the Vine, Flynn Rider and Hades - Looking for a Deal fail before, pass after; Tiana covered with prompt open and trigger waiting; ink/app ebc3b8839 (fivem): engine 1877 pass/1 known fail, cards 12003 pass/7 known fail, adapter 52 pass, types clean. Bot games on d389458e5, one log-only commit earlier: 200 of 200 two-player games identical to v0.7.0, 500 of 500 games with 3-4 players won without issues
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-22 three-player tests of Source of the Vine, Flynn Rider and Hades - Looking for a Deal fail before, pass after; Tiana covered with prompt open and trigger waiting
- **Fails if:** a player who is still in the game is skipped.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: three-player tests of Source of the Vine, Flynn Rider and Hades - Looking for a Deal fail before, pass after; Tiana covered with prompt open and trigger waiting (2026-12-22)
- [x] Step 2: Apply the fix
  > evidence: ebc3b8839; reviewed twice by an independent Fable reviewer, second verdict ship (2026-12-22)
- [x] Step 3: Verify suite is green
  > evidence: ink/app ebc3b8839 (fivem): engine 1877 pass/1 known fail, cards 12003 pass/7 known fail, adapter 52 pass, types clean. Bot games on d389458e5, one log-only commit earlier: 200 of 200 two-player games identical to v0.7.0, 500 of 500 games with 3-4 players won without issues (2026-12-22)
