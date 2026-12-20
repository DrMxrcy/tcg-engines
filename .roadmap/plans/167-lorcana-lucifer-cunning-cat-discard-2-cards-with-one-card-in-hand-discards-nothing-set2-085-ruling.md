---
id: 167
title: Lorcana: Lucifer - Cunning Cat "discard 2 cards" with one card in hand discards nothing (set2-085 ruling)
type: bug
version: 0.4.0
status: done
created: 2026-12-19
---

# 🐛 Plan 167: Lorcana: Lucifer - Cunning Cat "discard 2 cards" with one card in hand discards nothing (set2-085 ruling)
> Type: bug · Target: v0.4.0

## 🔍 Symptom & Reproduction
- **Observed:** Ruling: the opponent may choose to discard 2 cards with only 1 in hand and discards that card. Engine discards nothing. Skipped test: 002/characters/085-lucifer-cunning-cat.test.ts:66 (found in CHORE-121)
- **Expected:** With 1 card in hand and no action, the opponent may choose "discard 2 cards" and discards that card (set2-085 ruling, CR 1.2.3).
- **Repro steps:** Lucifer - Cunning Cat played; opponent holds 1 non-action card and chooses "discard 2 cards".

## 🩺 Root Cause
- **Culprit:** composed-effect-resolver isEffectCurrentlyLegal (discard branch) and selection-context deriveLegalChoiceIndices
- **Why:** a choice option needed the full discard amount to be legal; the prompt also ignored the discard filter

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-20 option 0 legal with 1 card and discards it; action option illegal without an action
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-20 before 1 fail (flags 3 pass 1 fail), after 4 pass
- **Fails if:** an "or" discard option or a sequence discard cost becomes payable with fewer cards

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: Lucifer ruling test before: Expected "discard" Received "hand"; flags before legal false/true; ink/app 5ea7896c4 (2026-12-20)
- [x] Step 2: Apply the fix
  > evidence: shared discard-option-legality helper (choice: >=1 eligible card; or and sequence cost strict) used by the resolver and the prompt flags; lane executor; verifier (sonnet) CONFIRMED; note: Trust in Me mode 2 now selectable with 1 card (CR 1.2.3); empty hand stays illegal (open rules question) (2026-12-20)
- [x] Step 3: Verify suite is green
  > evidence: fivem at ink/app f4939124f (batch: 139,167,171): engine 1678 pass / 1 fail (baseline); cards 11581 pass / 7 fail (generate-legacy-card-map, baseline); check-types types/engine/cards 0 errors (2026-12-20)
