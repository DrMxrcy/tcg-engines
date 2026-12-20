---
id: 202
title: Lorcana multiplayer: "during your turn" / "during an opponent's turn" trigger restrictions and end-of-turn delayed triggers track the wrong player after a removed seat is skipped
type: bug
version: 0.5.0
status: done
created: 2026-12-20
foundIn: 144
---

# 🐛 Plan 202: Lorcana multiplayer: "during your turn" / "during an opponent's turn" trigger restrictions and end-of-turn delayed triggers track the wrong player after a removed seat is skipped
> Type: bug · Target: v0.5.0

## 🔍 Symptom & Reproduction
- **Observed:** External audit 2026-12-20, checked in code: triggered-abilities/index.ts:169-195 resolveTurnPlayerForTriggerRestrictions computes the turn player as playerIds[(otpIndex + totalCompletedTurns % playerIds.length) % n] from turnsCompletedByPlayer; once pass-turn skips a removed seat the arithmetic lands on the wrong seat for the rest of the match. Also feeds getDelayedDuePlayerId (end-of-turn delayed triggers). Unreproduced until a failing test.
- **Expected:** After a removed seat is skipped, "during your turn" / "during an opponent's turn" trigger restrictions and conditions, and the due player of end-of-turn delayed triggers, follow the real turn owner.
- **Repro steps:** 3 seats, player two concedes on player one's turn, player one passes: Snow White - Merry as the Morning NEVER FORGOTTEN fires on player three's own turn and not on player one's; Candy Drift played by player three is due to player two and never banishes.

## 🩺 Root Cause
- **Culprit:** triggered-abilities/index.ts resolveTurnPlayerForTriggerRestrictions (also used by getDelayedDuePlayerId).
- **Why:** It computed playerIds[(otpIndex + totalCompletedTurns % n) % n]; after plan 144 pass-turn skips removed seats, so the arithmetic drifts one seat per skip.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-20 Snow White and Candy Drift 3-player repro passes
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-20 tests fail before (0 pass 3 fail) and pass after
- **Fails if:** 2-player trigger timing changes.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: lane 202 98cdc8af5: the function now returns resolveTurnOwnerId (status.turnOwnerId, written by choose-who-goes-first and pass-turn; same OTP fallback before the first turn change); before (test only): 0 pass 3 fail (2026-12-20)
- [x] Step 2: Apply the fix
  > evidence: snow-white-merry-as-the-morning-three-player.test.ts and candy-drift-three-player.test.ts 3 pass; 2-player fuzz identical after merge; parent self-review (one-line delegation), no independent verifier (2026-12-20)
- [x] Step 3: Verify suite is green
  > evidence: fivem ink/app 33a7de8c3 (batch c10): engine 1767 pass / 1 fail (baseline admission test); cards 11820 pass / 7 fail (all generate-legacy-card-map); check-types 0/0/0 errors; adapter 45 pass / 0 fail; 2-player fuzz seeds 2000-2199 identical to 9950d3fd3 (0 of 200 differ, fpHash/ms excluded); FUZZ_SEATS=4 pod 200/200 winners and FUZZ_SEATS=3 300/300 winners, GATE: PASS (2026-12-20)
