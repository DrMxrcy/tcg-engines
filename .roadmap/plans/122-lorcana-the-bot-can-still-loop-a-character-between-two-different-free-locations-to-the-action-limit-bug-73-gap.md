---
id: 122
title: Lorcana: the bot can still loop a character between two different free locations to the action limit (BUG-73 gap)
type: bug
version: 0.3.0
status: done
created: 2026-12-19
---

# 🐛 Plan 122: Lorcana: the bot can still loop a character between two different free locations to the action limit (BUG-73 gap)
> Type: bug · Target: v0.3.0

## 🔍 Symptom & Reproduction
- **Observed:** BUG-73 (ink/app ebc122d49) stops copy-to-copy moves only. Two different free locations still let the planner move one character back and forth until the 2,500-action limit: Carl's House - Flying High + Sugar Rush Speedway - Starting Line (both move cost 0); Map of Treasure Planet + cost-1 locations; Jolly Roger - Hook's Ship for Pirates. Confirmed by the BUG-73 verifier's probe (plan 73 ruling 2026-12-17); not seen in 1,400+ fuzz games.
- **Expected:** with no other useful action, the bot passes the turn instead of moving the same character between locations; a move that only returns a character to where it was earlier this turn is never the bot's best candidate.
- **Repro steps:** reproduced 2026-12-19 on fivem, ink/app 5b8b5bed3: `.roadmap/notes/2026-12-19-bug122-repro.test.ts` (copy into `lorcana-engine/src/automation/`) puts two different mock locations with move cost 0 and lore 0 in play and a ready character at the first; `takeAutomatedActionForCurrentActor` 200 times never ends the turn (`Expected: 2, Received: 1`, 0 pass / 1 fail). Real-card versions: Carl's House - Flying High + Sugar Rush Speedway - Starting Line.

## 🩺 Root Cause
- **Culprit:** `lorcana-engine/src/automation/planner.ts` `enumerateMoveCharacterToLocationCandidates` (~2884): the BUG-73 guard skips only another copy of the character's current location (name + version match).
- **Why:** the planner takes its best candidate and passes only when none is left; a free move to a different location is always a candidate, so it never runs out. BUG-73's ruling rejected a 'not back to where it moved from this turn' guard because it needs new state; this case needs that guard or an equivalent no-progress rule.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-19 two free locations: bot passes the turn instead of ping-ponging (also with a move-cost reducer)
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-19 5 new tests fail on base, 9/9 pass on fix; paid both-ways test guards the previous over-restriction
- **Fails if:** the BUG-73 copy-to-copy test regresses; a first move to a location that gives lore, a quest bonus or a once-per-turn 'moves to a location' trigger stops being offered; engine move legality changes (the fix stays in the planner).

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: automated-actions location tests on base 2a837d183: 4 pass 5 fail (free ping-pong loops: Expected 2 Received 1; reverse/tie moves offered) (2026-12-19)
- [x] Step 2: Apply the fix
  > evidence: fix 27af1587c (stack 48abe03a8): possibly-free moves (cost 0 or static move-cost-reduction in play) by a character already at a location only go up (abilities, lore, instance id); paid moves and BUG-73 copy guard unchanged; 9 pass 0 fail; src/automation 181 clean / 260 stack (2026-12-19)
- [x] Step 3: Verify suite is green
  > evidence: stack 48abe03a8: check-types 3 pkgs 0; engine 1 fail, cards 7 fail, 0 new; fuzz 60/60 GATE PASS, base vs fix 0 of 60 seeds differ; Sonnet verifier v1 PARTIAL (blocked paid value moves) -> reworked -> v2 CONFIRMED (2026-12-19)
