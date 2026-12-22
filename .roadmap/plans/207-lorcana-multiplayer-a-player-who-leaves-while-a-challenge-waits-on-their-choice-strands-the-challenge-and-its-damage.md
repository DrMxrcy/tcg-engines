---
id: 207
title: Lorcana multiplayer: a player who leaves while a challenge waits on their choice strands the challenge, and its damage lands on a later turn
type: bug
version: 0.6.0
status: done
created: 2026-12-22
foundIn: 157
---

# 🐛 Plan 207: Lorcana multiplayer: a player who leaves while a challenge waits on their choice strands the challenge, and its damage lands on a later turn
> Type: bug · Target: v0.6.0

## 🔍 Symptom & Reproduction
- **Observed:** v0.6.0 release review, 3 players: P1 attacks P3, a declaration trigger banishes P2's character, P2 is asked the Scrooge choice and concedes. G.challengeState stays at declaration; the damage is dealt during P3's turn. Also reachable without a Coconut when the leaving player's own trigger was in the bag.
- **Expected:** The challenge goes on at once without the player who left; it ends with no damage when the attacking player leaves (CR 9.2.3). The turn player then has priority.
- **Repro steps:** 3 players: a declaration trigger banishes a third player's character; that player concedes while their choice or trigger is the only thing waiting.

## 🩺 Root Cause
- **Culprit:** lorcana-engine/src/runtime-moves/moves/turn/leave-game.ts
- **Why:** Leaving resumed a waiting turn change but never a waiting challenge, and never returned priority to the turn player.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-22 f9b906f7d, a0d7ecce5, 161274836. Independent review (sonnet) found priority left with the wrong player; the automated commit review found a stale turn owner. Both reproduced by a failing test, then fixed
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-22 leave-during-challenge.test.ts and 031-scrooge test: on the old code 2 engine and 1 card test fail (challengeState stays at declaration); priority case fails separately; passes after the fix
- **Fails if:** two-player games change (fuzz) or another leave path breaks.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: leave-during-challenge.test.ts and 031-scrooge test: on the old code 2 engine and 1 card test fail (challengeState stays at declaration); priority case fails separately (2026-12-22)
- [x] Step 2: Apply the fix
  > evidence: f9b906f7d, a0d7ecce5, 161274836. Independent review (sonnet) found priority left with the wrong player; the automated commit review found a stale turn owner. Both reproduced by a failing test, then fixed (2026-12-22)
- [x] Step 3: Verify suite is green
  > evidence: fivem, ink/app 161274836: engine 1864 pass / 1 fail (match admission, baseline), cards 11939 pass / 7 fail (generate-legacy-card-map, baseline), adapter 52/52, check-types clean for types, engine, cards and no error in adapter sources; 2-player fuzz 200/200 identical to 28060f67d; bot games with a winner: Coconut 4 seats 200/200, 3 seats 100/100, Pod 4 seats 200/200 (2026-12-22)
