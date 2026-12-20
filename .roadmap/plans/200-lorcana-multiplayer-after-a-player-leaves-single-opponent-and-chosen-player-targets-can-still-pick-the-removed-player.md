---
id: 200
title: Lorcana multiplayer: after a player leaves, single-opponent and chosen-player targets can still pick the removed player
type: bug
version: 0.5.0
status: done
created: 2026-12-20
foundIn: 144
---

# 🐛 Plan 200: Lorcana multiplayer: after a player leaves, single-opponent and chosen-player targets can still pick the removed player
> Type: bug · Target: v0.5.0

## 🔍 Symptom & Reproduction
- **Observed:** v0.5.0 review: target-resolver.ts resolvePlayerTargets "opponent" takes opponents[0] and "chosen" offers every seat from state.playerIds without excluding G.removedPlayers; same in resolveOwnerPlayerIds, lorcana-engine-base getOrTargetPlayerIds, and direct playerIds reads in draw/gain-lore/lose-lore/mill/gain-ink-drop/count/discard effects and the chosen-player prompt. Seats p1,p2,p3 with p2 conceded: a target "OPPONENT" effect from p1 hits removed p2 and p3 is untouched; a choose-a-player prompt offers p2.
- **Expected:** A player who left the game (CR 9.2.3) is no longer an opponent (CR 1.3.5.2) and cannot be picked by any player selector or chosen-player prompt.
- **Repro steps:** 3 seats, p2 concedes. p1 plays the "loses 1 lore" effect of LeFou - Cake Thief (target OPPONENT): p2 loses lore instead of p3. Second Star to the Right ("Chosen player draws 5 cards") offers p2.

## 🩺 Root Cause
- **Culprit:** targeting/runtime/target-resolver.ts resolvePlayerTargets / resolvePlayersActiveFirst built player lists from state.playerIds; draw, lose-lore, gain-lore, mill and gain-ink-drop, the chosen-player prompt (selection-context.ts), the opponent-chooser lookups and both getOrTargetPlayerIds copies (lorcana-engine-base.ts, automation/planner.ts) did the same.
- **Why:** Plan 144 added G.removedPlayers, but only for-each-opponent, chosen-opponent, conditions and variable amounts (plans 145-147) skipped it.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-20 the LeFou and Second Star repro passes
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-20 test fails before (0 pass 2 fail) and passes after
- **Fails if:** any player list changes content or order when nobody has left (2-player output must stay identical).

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: lane 200 28e70c80a: filterPlayersInGame (player-removal.ts) and resolvePlayersInGame (target-resolver.ts) used by every player selector, the 5 effects, the prompt, the opponent choosers and both getOrTargetPlayerIds; before (test only): LeFou Expected 2 Received 3, Second Star prompt offers player_two (2026-12-20)
- [x] Step 2: Apply the fix
  > evidence: removed-player-targets-three-player.test.ts 2 pass; verifier CONFIRMED (independent fivem run: fails without the engine change, engine 1746/1, cards 11817/7, typecheck clean); low follow-ups noted: coverage only for lose-lore and draw, composed-effect-resolver.ts:1461 no-target path reads unfiltered seats (2026-12-20)
- [x] Step 3: Verify suite is green
  > evidence: fivem ink/app 33a7de8c3 (batch c10): engine 1767 pass / 1 fail (baseline admission test); cards 11820 pass / 7 fail (all generate-legacy-card-map); check-types 0/0/0 errors; adapter 45 pass / 0 fail; 2-player fuzz seeds 2000-2199 identical to 9950d3fd3 (0 of 200 differ, fpHash/ms excluded); FUZZ_SEATS=4 pod 200/200 winners and FUZZ_SEATS=3 300/300 winners, GATE: PASS (2026-12-20)
