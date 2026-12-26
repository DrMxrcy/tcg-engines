---
id: 203
title: Lorcana multiplayer: a player who leaves during choose-first-player or mulligan corrupts setup or wedges the game
type: bug
version: 0.5.0
status: done
created: 2026-12-20
foundIn: 144
bugsFound: 205
---

# 🐛 Plan 203: Lorcana multiplayer: a player who leaves during choose-first-player or mulligan corrupts setup or wedges the game
> Type: bug · Target: v0.5.0

## 🔍 Symptom & Reproduction
- **Observed:** External audit 2026-12-20, checked in code: removePlayerFromGame (player-removal.ts) never removes the player from status.pendingMulligan, so mulligan.endIf (pendingMulligan empty) can never pass; a removed non-chooser can still be picked by chooseWhoGoesFirst and is dealt an opening hand; a chooser leaving runs continuePendingTurnTransition during setup; if the removed player is otp, main game opens turn 1 for them. BUG-199 makes clock/disconnect forfeits reach this path. Unreproduced until a failing test.
- **Expected:** A player who leaves during choose-first-player or mulligan is out (CR 9.2.3, 1.8.1.3), setup goes on with the rest, and the last player remaining wins.
- **Repro steps:** 3- or 4-seat fixture in setup, forfeitGame with loserId during choose-first-player or mulligan: phase jumps to main, a removed player can be chosen to go first, the leaver stays in pendingMulligan, setup never ends, a removed starting player keeps turn 1.

## 🩺 Root Cause
- **Culprit:** leave-game.ts loseAndLeaveGame always ran the main-game path; removePlayerFromGame never touched status.pendingMulligan, otp or choosingFirstPlayer; chooseWhoGoesFirst did not check removed players.
- **Why:** Plan 144 removal was built for the main game only.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-20 setup-leave repro passes at 3 and 4 seats
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-20 tests fail before (5 fail) and pass after; 2-player guard test green
- **Fails if:** 2-player setup changes.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: lane 203 860e0ae2f: setup/leave-during-setup.ts (pass the first-player choice and the starting-player role to the next player on the left still in the game, drop the leaver from pendingMulligan, end setup when nobody is pending); chooseWhoGoesFirst rejects and filters removed players; before: 2 pass 5 fail (2026-12-20)
- [x] Step 2: Apply the fix
  > evidence: leave-during-setup.test.ts 7 pass; verifier CONFIRMED (independent fivem run, 5 of 7 fail without the fix, engine 1753/1). Engine assumption: CR 2.2.1.1 leaves the method open, so the choice passes left. Concede during setup is still refused by the setup move list although CR 2.3.3.4 allows it: separate follow-up (2026-12-20)
- [x] Step 3: Verify suite is green
  > evidence: fivem ink/app 33a7de8c3 (batch c10): engine 1767 pass / 1 fail (baseline admission test); cards 11820 pass / 7 fail (all generate-legacy-card-map); check-types 0/0/0 errors; adapter 45 pass / 0 fail; 2-player fuzz seeds 2000-2199 identical to 9950d3fd3 (0 of 200 differ, fpHash/ms excluded); FUZZ_SEATS=4 pod 200/200 winners and FUZZ_SEATS=3 300/300 winners, GATE: PASS (2026-12-20)

## ⚖️ Rulings

- **Ruling (2026-12-20, engine):** Engine assumption (owner to confirm): when the player choosing who goes first leaves, the choice passes to the next player on their left still in the game; when the starting player leaves during setup, the next player in turn order becomes the starting player. CR 2.2.1.1 leaves the method of picking the starting player to the players or format; CR 2.1.3 / 9.2.1 turn order is used as the tie-in.
- **Ruling (2026-12-26, agent):** Checked 2026-12-26: no source covers leaving during setup. The engine choice fits CR 9.2.1 and the old rule 3.2.1.2, so it stays.
