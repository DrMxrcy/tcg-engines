---
id: 199
title: Lorcana multiplayer: a clock or disconnect forfeit through the server adapter ends the whole 3-4 player match instead of removing the forfeiting player
type: bug
version: 0.5.0
status: done
created: 2026-12-20
foundIn: 144
---

# 🐛 Plan 199: Lorcana multiplayer: a clock or disconnect forfeit through the server adapter ends the whole 3-4 player match instead of removing the forfeiting player
> Type: bug · Target: v0.5.0

## 🔍 Symptom & Reproduction
- **Observed:** v0.5.0 review: lorcana-server-adapter/src/lorcana-server-engine.ts:117 forfeit(winnerId, reason) calls engine.forfeitGame(winnerId, reason) with no loserId; ServerGameEngine.forfeit has no loser parameter. In a 3-4 seat game a timeout/disconnect forfeit ends the match for winnerId. Plan 144 acceptance (clock removes the player, game goes on) is met only at the LorcanaServer.forfeitGame API (options.loserId), not through the adapter.
- **Expected:** A clock or disconnect forfeit through the adapter in a 3-4 seat match removes the losing seat (CR 9.2.3 extension per plan 144), play goes on, and the last player wins (CR 1.8.1.3). With 2 seats, winnerId wins and the game ends.
- **Repro steps:** Create a 3-seat engine with lorcanaCreateServerEngine and call adapter.forfeit("p2", "loss-on-time", ctx): the game ends for p2 because there is no way to name the loser.

## 🩺 Root Cause
- **Culprit:** lorcana-server-adapter/src/lorcana-server-engine.ts:114-117 forfeit called forfeitGame(winnerId, reason) with no loser; the ServerGameEngine.forfeit? signature had no loser parameter.
- **Why:** Without a loser, forfeitGame takes the end-game branch for winnerId; only the loserId branch calls loseAndLeaveGame.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-20 repro test (3 and 4 seats) passes through the adapter when the host names the loser
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-20 forfeit-seats.test.ts fails before and passes after (2 fail to 0 fail); 2-seat cases green before and after
- **Fails if:** 2-player forfeit changes, or a forfeit with a bad loserId changes the game state.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: lane 199 c0ae0fbec, eb23f3ba0, 1ea417ef2: adapter forfeit takes optional { loserId }, and the shared ServerGameEngine.forfeit? gets the same optional 4th parameter in both lorcana/packages/shared and agnostic-simulator/packages/shared (the copy the adapter and app compile against); before (test only): 3- and 4-seat tests fail with hasGameEnded Expected false Received true (2026-12-20)
- [x] Step 2: Apply the fix
  > evidence: lorcana-server-engine.forfeit-seats.test.ts: 3-seat, 4-seat, 2-seat with and without loser, plus 4 rejected cases (loser is the winner, unknown seat, loser already removed, winner already removed) leave the state unchanged; adapter 45 pass / 0 fail; verifier PARTIAL on the first commit (shared interface unchanged, rejected cases untested), both addressed; app must pass loserId in its clock/disconnect forfeit (handoff) (2026-12-20)
- [x] Step 3: Verify suite is green
  > evidence: fivem ink/app 33a7de8c3 (batch c10): engine 1767 pass / 1 fail (baseline admission test); cards 11820 pass / 7 fail (all generate-legacy-card-map); check-types 0/0/0 errors; adapter 45 pass / 0 fail; 2-player fuzz seeds 2000-2199 identical to 9950d3fd3 (0 of 200 differ, fpHash/ms excluded); FUZZ_SEATS=4 pod 200/200 winners and FUZZ_SEATS=3 300/300 winners, GATE: PASS (2026-12-20)
