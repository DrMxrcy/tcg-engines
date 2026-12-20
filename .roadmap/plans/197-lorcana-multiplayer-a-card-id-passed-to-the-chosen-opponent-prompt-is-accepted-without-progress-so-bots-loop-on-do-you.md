---
id: 197
title: Lorcana multiplayer: a card id passed to the chosen-opponent prompt is accepted without progress, so bots loop on Do You Want to Build A Snowman? until the action limit
type: bug
version: 0.5.0
status: done
created: 2026-12-20
---

# 🐛 Plan 197: Lorcana multiplayer: a card id passed to the chosen-opponent prompt is accepted without progress, so bots loop on Do You Want to Build A Snowman? until the action limit
> Type: bug · Target: v0.5.0

## 🔍 Symptom & Reproduction
- **Observed:** Found by the CHORE-148 3/4-seat fuzz (seeds 2103 s3; 2048, 2064, 2119, 2125 s4): the bot plays Do You Want to Build A Snowman? with a pre-picked card target (playCard targets [t000139]); the engine carries it into the chosen-opponent prompt; resolveEffect {targets:[cardId]} returns success and the same prompt comes back under a new pending id, forever. Direct 3-player repro: resolveNextPending({targets:[cardId]}) on the prompt succeeds and re-suspends. Expected: reject non-player targets (INVALID_ACTION_TARGET), and the bot should not pre-pick card targets for a chosen-opponent wrapper in 3+ seats.
- **Expected:** The chosen-opponent prompt accepts only a remaining opponent; card ids are rejected (INVALID_ACTION_TARGET); playCard cannot pre-pick a card for the chosen opponent's child in 3+ seats.
- **Repro steps:** 3 players: Do You Want to Build A Snowman? played with targets [an opponent's character]; then resolveEffect with that card id at the chosen-opponent prompt.

## 🩺 Root Cause
- **Culprit:** target-analysis.ts analyzeEffectTargets walked into the unresolved chosen-opponent child
- **Why:** the child's card target looked legal before the opponent was chosen, so validation passed and the prompt re-suspended

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-20 card id rejected at the prompt, prompt unchanged; bot offers no targeted playCard
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-20 before 2 fail, after 53 pass; 3/4-seat fuzz 300/300 each
- **Fails if:** 2-player play changes or another chosen-opponent card loses a legal target

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: 2 tests before: Expected INVALID_ACTION_TARGET Received success true; bot plays with targets; ink/app 6b33cd436 (2026-12-20)
- [x] Step 2: Apply the fix
  > evidence: hideChosenOpponentChildren at the top of analyzeEffectTargets for 3+ seats (unresolved wrappers only; same reference for 2 seats); lane executor; verifier (sonnet) CONFIRMED (178 chosen files scanned: no controller-side pre-pick target inside a wrapper) (2026-12-20)
- [x] Step 3: Verify suite is green
  > evidence: fivem at ink/app 100beea40 (batch: 197, 148 coverage tests): engine 1738 pass / 1 fail (baseline); cards 11815 pass / 7 fail (generate-legacy-card-map, baseline); check-types 0 errors (2026-12-20)
