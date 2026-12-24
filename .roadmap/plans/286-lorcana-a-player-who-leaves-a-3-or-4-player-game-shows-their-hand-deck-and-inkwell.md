---
id: 286
title: Lorcana: a player who leaves a 3 or 4 player game shows their hand, deck and inkwell
type: bug
version: 0.8.4
status: done
created: 2026-12-24
---

# 🐛 Plan 286: Lorcana: a player who leaves a 3 or 4 player game shows their hand, deck and inkwell
> Type: bug · Target: v0.8.4

## 🔍 Symptom & Reproduction
- **Observed:** Found by the 2026-12-24 bug hunt (hidden information), reproduced on fivem at ink/app 890e74980; paths under lorcana-engine/src. The cards move to limbo, a public faceup zone (runtime-zone-config.ts:102), so every view names them (CR 7.1.3, 9.2.3). Plan 260 hides only cards facedown under another card.
- **Expected:** Cards nobody had seen stay unknown when their owner leaves the game (CR 9.2.3 removes them from the game; it does not reveal them).
- **Repro steps:** In a 3-player game player two concedes; player one's view then names every card of their hand, deck and inkwell.

## 🩺 Root Cause
- **Culprit:** player-removal.ts moves all the cards to limbo, a public faceup zone.
- **Why:** Limbo is the out-of-game holding zone, and nothing marked the hidden cards as facedown there.

## ✅ Acceptance
- **Passes when:** the hidden cards appear as nameless slots to every viewer, and cards from play and discard stay known
  > accepted: 2026-12-24 f511f7e07: player-removal.test.ts checks both other players and a spectator
- **Passes when:** the player-removal test fails on the old code and passes on the fix
  > accepted: 2026-12-24 the new test fails on the old code, player-removal.test.ts passes on the fix
- **Fails if:** the game cannot go on after a player leaves

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: player-removal.test.ts, first failing (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: ink/app f511f7e07 (2026-12-24)
- [x] Step 3: Verify suite is green
  > evidence: bld84 (fivem) at 35bdfceb1: types clean, lorcana-engine 1913/0, lorcana-cards 12146/0, lorcana-server-adapter 54/0, fmt and lint clean (2026-12-24)
