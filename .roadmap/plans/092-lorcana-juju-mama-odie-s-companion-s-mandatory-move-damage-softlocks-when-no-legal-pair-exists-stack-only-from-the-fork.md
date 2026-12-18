---
id: 92
title: Lorcana: Juju - Mama Odie's Companion's mandatory move-damage softlocks when no legal pair exists (stack only, from the fork PR #1 damage-move-sides validator)
type: bug
version: 0.1.3
status: done
created: 2026-12-17
foundIn: 16
---

# 🐛 Plan 92: Lorcana: Juju - Mama Odie's Companion's mandatory move-damage softlocks when no legal pair exists (stack only, from the fork PR #1 damage-move-sides validator)
> Type: bug · Target: v0.1.3

## 🔍 Symptom & Reproduction
- **Observed:** Fuzz seed 124 on ink/app 0036b8df8: Juju BEES' KNEES (mandatory) with player one holding no characters; the only planner candidate is rejected ('Choose a character to move damage from and a legal character to move it to'), resolveBag with no targets opens a min-2 target selection nobody can fill, targets [] rejected RESOLVE_BAG_TARGETS_REQUIRED. Human cannot resolve either. Upstream 6de59de1 does not softlock (own-own pair accepted). orderDamageMoveTargetVariants (stack planner.ts:1368-1420) keeps illegal pairs; hasUnfillableChosenSlot only runs for optional effects. Expected: fizzle per CR 1.2.3/6.1.2 and the planner offers the empty answer; test must assert no pending effect left. Draft planner half: fivem:~/bug72-stack-orderdamage.patch. Maybe also Alma Madrigal - Heart of the Family.
- **Expected:** With no legal (from, to) pair the mandatory move does as much as it can, which is nothing (CR 1.2.3, 6.1.2): the bag item clears, no pending target selection is left, and humans and the bot both move on.
- **Repro steps:** Player one has a damaged character and plays Juju; the opponent has only an item in play. On the PR #1 base the bag item (or the pending selection it opens) needs two targets that the damage-move validator never accepts, and `[]` is rejected. Fuzz seed 124 on ink/app 45b6cff45 concedes for the same reason.

## 🩺 Root Cause
- **Culprit:** `targeting/runtime/target-availability.ts` `canSatisfyRequiredSelection` and `runtime-moves/resolution/action-effects/selection-context.ts` `buildGenericTargetSelectionContext` (fork PR #1 branch, de7debdab).
- **Why:** The availability check counts the union of both ends as candidates, so own characters make the selection look satisfiable, and the empty-resolution path only opens with zero candidates. PR #1's validator then rejects every pair, so no answer is legal. Fix: `hasNoLegalDamageMovePair` makes a no-pair move auto-reject for no valid targets, and no pending selection is built for it. The draft planner change was dropped: it was not needed once the engine fizzles, and it made fuzz seed 2484 concede.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-18 Juju with only an opposing item: bag 0, no pending, damage unchanged, for play-time fizzle, human targets []/none, and bot (041 Juju tests); fuzz seed 124 now ends with a winner
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-18 on de7debdab engine files the Juju tests fail 2 pass/6 fail (bot concedes, [] rejected, bag 1); with fix 7 pass/1 fail (pre-existing upstream failure)
- **Fails if:** a move-damage with a legal pair, or an optional (`may`) move, changes behaviour; or the engine/card suites gain a failure against the upstream or stack baselines; or the 1200-game fuzz gains a concede.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: Juju BUG-92 tests fail on de7debdab: 2 pass / 6 fail (2026-12-18)
- [x] Step 2: Apply the fix
  > evidence: f34af9158: hasNoLegalDamageMovePair in target-availability.ts + no pending selection in selection-context.ts; Juju 7/1 (known upstream fail) (2026-12-18)
- [x] Step 3: Verify suite is green
  > evidence: fix f34af9158 (branch fix/lorcana-damage-move-no-legal-pair, on fork PR #1 de7debdab): engine 1390/2, cards 10557/36, 0 new vs upstream; tsc 3/3 ok. Stack ink/app 5d53c8587: engine 1525/1, cards 10988/7, 0 new vs 45b6cff45; repro 0 regression; fuzz 2000x1200 1200/1200 winners GATE PASS; seeds 124 and 2484 winners. Verifier (sonnet) CONFIRMED. (2026-12-18)

## ⚖️ Rulings

- **Ruling (2026-12-18, engine-coder):** CR 1.2.3/6.1.2: a mandatory chosen-to-chosen damage move with no legal (from, to) pair does nothing; no choice is required and the bag item clears. Draft planner-only change dropped (made seed 2484 concede).
