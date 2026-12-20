---
id: 194
title: Lorcana multiplayer: when a leaving player was making a mandatory choice for another player's effect, the rest of that effect is dropped
type: bug
version: 0.5.0
status: done
created: 2026-12-20
---

# 🐛 Plan 194: Lorcana multiplayer: when a leaving player was making a mandatory choice for another player's effect, the rest of that effect is dropped
> Type: bug · Target: v0.5.0

## 🔍 Symptom & Reproduction
- **Observed:** Found by the FEAT-144 re-review (probe D on fivem): P1 plays "for each opponent: choice (chooser opponent), then gain 3 lore"; P2 concedes while choosing. leave-game.ts voidPendingChoicesOf answers with nothing, the mandatory choice re-suspends 20 times, then dropPendingChoicesOf discards the continuation: P3 is never asked and P1 gains 0 lore. Also writes up to 20 resolve log lines. Expected: skip the leaver's choice and continue the controller's effect (P3 still chooses, P1 still gains 3).
- **Expected:** When a leaving player was making a mandatory choice for another player's effect, that step is skipped and the controller's effect continues (CR 9.2.3, 7.7).
- **Repro steps:** 3 players: P1 plays "each opponent chooses: draw or lose 1 lore, then gain 3 lore"; P2 concedes while choosing.

## 🩺 Root Cause
- **Culprit:** leave-game.ts voidPendingChoicesOf answered with nothing, the mandatory choice re-suspended 20 times, then dropPendingChoicesOf discarded the continuation
- **Why:** an empty answer is illegal for a mandatory choice, and the drop fallback threw away remainingEffects

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-20 P3 still chooses, P1 ends at 3 lore, nothing pending
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-20 before 1 fail, after 14 pass
- **Fails if:** optional choices of a leaver change, or 2-player play changes

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: ultimatum test before: Expected length 1 Received 0 (13 pass 1 fail); ink/app 9a2bc68b9 (2026-12-20)
- [x] Step 2: Apply the fix
  > evidence: validate the empty answer first; if illegal, skipPendingStep keeps remainingEffects and drops only the leaver step (one execute, no retries); lane executor; verifier (sonnet) PARTIAL, low only (coverage of other pending kinds; queued-leaver case fixed in FEAT-145) (2026-12-20)
- [x] Step 3: Verify suite is green
  > evidence: fivem at ink/app 99588c7ab (batch: 194,195,145,147 part 1): engine 1734 pass / 1 fail (baseline); cards 11743 pass / 7 fail (generate-legacy-card-map, baseline); check-types types/engine/cards 0 errors (2026-12-20)
