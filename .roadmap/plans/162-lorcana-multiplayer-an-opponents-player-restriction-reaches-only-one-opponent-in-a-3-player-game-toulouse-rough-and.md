---
id: 162
title: Lorcana multiplayer: an "opponents" player restriction reaches only one opponent in a 3-player game (Toulouse - Rough and Tumble)
type: bug
version: 0.5.0
status: done
created: 2026-12-19
---

# 🐛 Plan 162: Lorcana multiplayer: an "opponents" player restriction reaches only one opponent in a 3-player game (Toulouse - Rough and Tumble)
> Type: bug · Target: v0.5.0

## 🔍 Symptom & Reproduction
- **Observed:** App handoff 3 item 6 probe on ink/app 655d331b8: test .roadmap/notes/app-handoff-3/findings/182-toulouse-rough-and-tumble-three-player.finding.test.ts. player_three plays an action on its turn; G.temporaryPlayerRestrictions.restrictionsByPlayer gets only player_two. Card text "opponents" means every other player (CR 1.3.5.2). 2-player expiry is correct (regression test 182-...-expiry.test.ts). Belongs with the pods opponent-quantifier work (#147).
- **Expected:** Toulouse - Rough and Tumble in a 3-player game restricts every opponent until the start of the controller's next turn (CR 1.3.5.1).
- **Repro steps:** 3 players; player three plays Toulouse; players one and two try to play an action.

## 🩺 Root Cause
- **Culprit:** restriction-effect.ts player target went through the EACH_OPPONENT/OPPONENTS 1v1 alias
- **Why:** resolvePlayerTargets took only opponents[0]

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-20 both opponents restricted, controller not, restriction ends at the controller's next turn
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-20 before 1 fail, after 10 pass
- **Fails if:** 2-player restriction expiry or other OPPONENTS restriction cards change

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: 3-player test before: "Expected command not to succeed" (9 pass 1 fail); ink/app 625bfd6e2 (2026-12-20)
- [x] Step 2: Apply the fix
  > evidence: player-target restrictions resolve OPPONENTS/EACH_OPPONENT as each-player excluding self; lane executor; parent self-review (6-line hunk); 7 other OPPONENTS restriction cards 37 pass (2026-12-20)
- [x] Step 3: Verify suite is green
  > evidence: fivem at ink/app 863a98010 (batch: 131,149,150,162,186): engine 1688 pass / 1 fail (baseline); cards 11625 pass / 7 fail (generate-legacy-card-map, baseline); check-types types/engine/cards 0 errors (2026-12-20)
