---
id: 204
title: Lorcana multiplayer: the engine's own clock expiry (handleReserveExpiry / handleWindowExpiry) ends a 3-4 player match instead of removing the timed-out player
type: bug
version: 0.5.0
status: done
created: 2026-12-20
foundIn: 144
---

# 🐛 Plan 204: Lorcana multiplayer: the engine's own clock expiry (handleReserveExpiry / handleWindowExpiry) ends a 3-4 player match instead of removing the timed-out player
> Type: bug · Target: v0.5.0

## 🔍 Symptom & Reproduction
- **Observed:** External audit 2026-12-20, checked in code: core/runtime/time-control.ts handleReserveExpiry sets gameEnded and winner = getOpponentId(state, playerId); handleWindowExpiry forfeit branch ends the game. With 3-4 seats the timed-out player should leave (CR 9.2.3 extension per plan 144) and play go on. Confirm which hosts reach this path. Unreproduced until a failing test.
- **Expected:** With 3+ players in the game, clock expiry does not end the match; the timed-out player leaves (CR 9.2.3) and play goes on; with 2 seats the game ends as before.
- **Repro steps:** Chess-clock MatchState with 3 or 4 seats: handleReserveExpiry(state, "p1") sets gameEnded with winner p2; handleWindowExpiry(state, "p2", false) ends the game; with p2 already removed the winner is the removed p2.

## 🩺 Root Cause
- **Culprit:** core/runtime/time-control.ts handleReserveExpiry and the forfeit branch of handleWindowExpiry.
- **Why:** Both ignored how many seats remain; getOpponentId returns the first other clock key.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-20 3- and 4-seat reserve and window expiry repro passes
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-20 tests fail before (5 fail) and pass after; old 2-seat tests unchanged
- **Fails if:** 2-seat clock expiry changes.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: lane 204 393f7d3f9: with more than one player remaining the handlers return the state unchanged and the host removes the player through forfeitGame with loserId; last-two winner is the remaining player. No host calls these handlers today (not exported from src/index.ts; the live clock path is the adapter, BUG-199); before: 5 fail (2026-12-20)
- [x] Step 2: Apply the fix
  > evidence: time-control.test.ts 3-4 seat block and player-removal.test.ts engine case 93 pass / 0 fail; parent self-review, no independent verifier (unreached code) (2026-12-20)
- [x] Step 3: Verify suite is green
  > evidence: fivem ink/app 33a7de8c3 (batch c10): engine 1767 pass / 1 fail (baseline admission test); cards 11820 pass / 7 fail (all generate-legacy-card-map); check-types 0/0/0 errors; adapter 45 pass / 0 fail; 2-player fuzz seeds 2000-2199 identical to 9950d3fd3 (0 of 200 differ, fpHash/ms excluded); FUZZ_SEATS=4 pod 200/200 winners and FUZZ_SEATS=3 300/300 winners, GATE: PASS (2026-12-20)
