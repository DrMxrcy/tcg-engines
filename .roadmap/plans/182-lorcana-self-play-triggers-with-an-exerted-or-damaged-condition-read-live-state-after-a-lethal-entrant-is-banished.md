---
id: 182
title: Lorcana: self play triggers with an exerted or damaged condition read live state after a lethal entrant is banished (Merida - Wisp Conjurer FOCUSED ENERGY)
type: bug
version: 0.4.0
status: done
created: 2026-12-20
---

# 🐛 Plan 182: Lorcana: self play triggers with an exerted or damaged condition read live state after a lethal entrant is banished (Merida - Wisp Conjurer FOCUSED ENERGY)
> Type: bug · Target: v0.4.0

## 🔍 Symptom & Reproduction
- **Observed:** Found by the BUG-180 verifier (unreproduced): is-exerted/exerted conditions read live meta (triggered-abilities/index.ts ~1475-1488, rules/condition-evaluator.ts ~1517-1525); BUG-180 only covered observer subject filters via subjectStateAtPlay. Settle the rules first: an "if" condition on a trigger (CR 6.2.4) may be checked again at resolution, when the card is no longer in play; decide from the CR and rulings before changing behaviour.
- **Expected:** Merida - Wisp Conjurer FOCUSED ENERGY ("may enter play exerted to draw a card") still draws when she entered exerted and was banished before the draw resolved (CR 6.7.6; no "if" clause, so 6.2.4 does not apply).
- **Repro steps:** Play Merida exerted; another play trigger deals lethal damage to her and resolves first.

## 🩺 Root Cause
- **Culprit:** condition-evaluator.ts is-exerted and triggered-abilities/index.ts evaluateTriggeredAbilityCondition read live state of a card that left play
- **Why:** in the discard she is no longer exerted, so the trigger was skipped or never queued

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-20 Merida draws after being banished first; entering ready gives no draw
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-20 before 2 fail, after Merida 11 pass + engine 2 pass
- **Fails if:** is-exerted on cards still in play, or on cards other than the played card, changes

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: Merida test before: Expected "hand" Received "deck" (10 pass 1 fail); engine lethal-shift payoff before: Expected 1 Received 0; ink/app 8c1895dba (2026-12-20)
- [x] Step 2: Apply the fix
  > evidence: reuse BUG-180 subjectStateAtPlay.exerted when the target is the played card and out of play, at queue time and at resolution; lane executor (rules settled from CR 6.2.4, 6.7.6, 7.7.4); verifier (sonnet) PARTIAL: verified fail-before by reverting on fivem, each hunk needed; low: entry state not strict last known state (readied then banished, no card path) (2026-12-20)
- [x] Step 3: Verify suite is green
  > evidence: fivem at ink/app 8c1895dba: engine 1682 pass / 1 fail (baseline); cards 11619 pass / 7 fail (generate-legacy-card-map, baseline); check-types types/engine/cards 0 errors (2026-12-20)
