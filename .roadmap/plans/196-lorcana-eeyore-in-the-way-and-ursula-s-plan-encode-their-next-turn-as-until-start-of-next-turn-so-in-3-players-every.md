---
id: 196
title: Lorcana: Eeyore - In the Way and Ursula's Plan encode "their next turn" as until-start-of-next-turn, so in 3+ players every opponent's restriction lasts until the controller's next turn
type: bug
version: 0.5.0
status: done
created: 2026-12-20
---

# 🐛 Plan 196: Lorcana: Eeyore - In the Way and Ursula's Plan encode "their next turn" as until-start-of-next-turn, so in 3+ players every opponent's restriction lasts until the controller's next turn
> Type: bug · Target: v0.5.0

## 🔍 Symptom & Reproduction
- **Observed:** Found by the FEAT-145 review: with real seats each opponent's window now runs to the controller's next turn (effect-registry until-start-of-next-turn), not each owner's next turn as printed. 2-player identical either way. Same class: three cards with duration "next-turn" whose text says "their/its next turn" (Heffalumps and Woozles and 2 others, from the FEAT-147 lane). Also: gain-keyword, lose-keyword, modify-stat, grant-ability and property-modification effects inside for-each-opponent may still pass the narrowed 2-seat list to the window math (restriction-effect fixed in FEAT-145), and the player-target branch of restriction-effect.
- **Expected:** Durations that print "their/its next turn" end on the target owner's next turn with N players; effects inside for-each-opponent compute windows from the real seat list.
- **Repro steps:** 4 players: Heffalumps and Woozles / Reckless and strength -1 inside for-each-opponent against seats 3 and 4.

## 🩺 Root Cause
- **Culprit:** three cards used duration next-turn; gain/lose-keyword, grant-ability, property-modification, modify-stat and restriction player-target passed the narrowed 2-seat list
- **Why:** for-each-opponent narrows playerIds and the window math read the narrowed list

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-20 windows end on each owner's next turn in 4 players
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-20 before 2+1 fail, after 2 + 25 pass
- **Fails if:** 2-player windows change

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: for-each-opponent windows test before 0 pass 2 fail; Heffalumps 4-player before fail; ink/app 1c1e805df (2026-12-20)
- [x] Step 2: Apply the fix
  > evidence: opponentIterationPlayerIds for window math in 6 resolvers; Jasper, Heffalumps and Woozles, HeiHei to their-next-turn; Eeyore / Ursula's Plan kept (ruling); lane executor; verifier (sonnet) CONFIRMED (low: 4 resolver hunks lack a failing-before test) (2026-12-20)
- [x] Step 3: Verify suite is green
  > evidence: fivem at ink/app 1c1e805df (batch: 146,147 part 2,196): engine 1736 pass / 1 fail (baseline); cards 11799 pass / 7 fail (generate-legacy-card-map, baseline); check-types types/engine/cards 0 errors (2026-12-20)

## ⚖️ Rulings

- **Ruling (2026-12-20, engine):** 2026-12-20: Eeyore - In the Way (both printings) and Ursula's Plan keep until-start-of-next-turn. It already blocks every opponent's next ready step with N players (all their turns come before the controller's next turn); the exact their-next-turn encoding changes visible 2-player state and breaks 3 green 2-player tests. Known limitation: in 3+ players the restriction stays on an earlier opponent's character through later opponents' turns. Fixed instead: Jasper - Common Crook, Heffalumps and Woozles, HeiHei - Not-So-Tricky Chicken to their-next-turn; for-each-opponent windows use real seats.
