---
id: 205
title: Lorcana: concede is refused during the setup stages (choose first player, mulligan), although CR 2.3.3.4 allows conceding at any point including Setup
type: bug
version: 0.6.0
status: done
created: 2026-12-20
foundIn: 203
---

# 🐛 Plan 205: Lorcana: concede is refused during the setup stages (choose first player, mulligan), although CR 2.3.3.4 allows conceding at any point including Setup
> Type: bug · Target: v0.6.0

## 🔍 Symptom & Reproduction
- **Observed:** v0.5.0 BUG-203 lane: runtime-flow-config.ts lists only chooseWhoGoesFirst / alterHand plus forfeitGame as valid moves in the setup phases, so concede is rejected there. Enabling it changes 2-player setup move lists and the server concede fallback; the leave path (leave-during-setup.ts) already handles it.
- **Expected:** A player may concede during choose-first-player and mulligan (CR 2.3.3.4); 2 players: the other player wins; 3-4 players: the player leaves through the setup leave path.
- **Repro steps:** Start a match; in chooseFirstPlayer or mulligan, concede as either player: refused with FLOW_DISALLOWED ("Move 'concede' is not legal in phase 'chooseFirstPlayer'").

## 🩺 Root Cause
- **Culprit:** lorcana-engine/src/flow/runtime-flow-config.ts setup phases validMoves
- **Why:** Only chooseWhoGoesFirst/alterHand plus forfeitGame were listed in setup.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-21 concede-during-setup.test.ts 7/7 on ink/app 2808ffe24
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-21 before 1 pass / 6 fail, after 7/7; engine suite baseline only
- **Fails if:** 2-player setup move lists or fuzz outcomes change other than listing concede.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: runtime-moves/moves/setup/concede-during-setup.test.ts (7 tests): before 1 pass / 6 fail (FLOW_DISALLOWED), lane 205 fivem (2026-12-21)
- [x] Step 2: Apply the fix
  > evidence: fix f9db7a0aa (ink/app 5b5a0c767): concede added to chooseFirstPlayer and mulligan validMoves; after 7 pass / 0 fail; self-review by parent (2-line diff) (2026-12-21)
- [x] Step 3: Verify suite is green
  > evidence: ink/app 2808ffe24 (batch c11, pushed), fivem: engine 1834 pass / 1 fail (baseline admission test), cards 11820 pass / 7 fail (all generate-legacy-card-map), check-types 0/0/0; 2-player fuzz seeds 2000-2199 0/200 differ from 33a7de8c3; 4-seat pod 200/200 winners and 3-seat 300/300 winners, GATE: PASS (2026-12-21)

## ⚖️ Rulings

- **Ruling (2026-12-21, engine):** Concede during setup (CR 2.3.3.4): allowed in choose-first-player and mulligan; 2 players: the other player wins; 3-4 players: the player leaves through the BUG-203 setup path. getAvailableMoves now lists concede in setup.
