---
id: 163
title: Lorcana: Gramma Tala - Storyteller goes from inkwell back to hand when Dr. Facilier - Agent Provocateur's trigger resolves after hers (set1-146 ruling)
type: bug
version: 0.4.0
status: done
created: 2026-12-19
---

# 🐛 Plan 163: Lorcana: Gramma Tala - Storyteller goes from inkwell back to hand when Dr. Facilier - Agent Provocateur's trigger resolves after hers (set1-146 ruling)
> Type: bug · Target: v0.4.0

## 🔍 Symptom & Reproduction
- **Observed:** Ruling: once Gramma Tala is put into the inkwell, a later "return that card to hand" finds nothing. Engine still moves her inkwell->hand. Skipped test: lorcana-cards 001/characters/146-gramma-tala-storyteller.test.ts:75 (found in CHORE-121)
- **Expected:** With Dr. Facilier - Agent Provocateur in play, a challenged and banished Gramma Tala ends in either the inkwell or the hand, whichever trigger resolves first (set1-146 ruling, CR 7.1.6).
- **Repro steps:** Gramma Tala and Facilier in play; Gramma Tala is challenged and banished; resolve her trigger first, then Facilier's (and the reverse order).

## 🩺 Root Cause
- **Culprit:** triggered ability resolution never checked whether its card moved after the trigger fired (return-to-hand trigger-source, put-into-inkwell this-card)
- **Why:** a card that changes zones is a new card; the second trigger must not find it

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-20 both trigger orders leave her in the zone the first trigger chose
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-20 before 2 fail, after 11 pass (Gramma Tala, Facilier); project-board 18 pass
- **Fails if:** triggers whose card has not moved stop resolving

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: 2 order tests before: Expected "inkwell" Received "hand"; Expected "hand" Received "inkwell" (2 pass 2 fail); ink/app f16556331 (2026-12-20)
- [x] Step 2: Apply the fix
  > evidence: zonesAtTrigger recorded at enqueue (zone strings only, role keys), checked in return-to-hand and put-into-inkwell; stripped from every projected bag payload (16ae44851, projection test 17/1 before, 18/0 after); lane executor; verifier (sonnet) PARTIAL -> projection leak fixed; known limit documented: same-zone round trip not detected (2026-12-20)
- [x] Step 3: Verify suite is green
  > evidence: fivem at ink/app ad9d8fdbc (batch: 178,163,177): engine 1679 pass / 1 fail (baseline); cards 11598 pass / 7 fail (generate-legacy-card-map, baseline); check-types types/engine/cards 0 errors (2026-12-20)
