---
id: 180
title: Lorcana: "whenever you play a damaged or exerted character" observers miss a character that enters with lethal damage and is banished before triggers are processed
type: bug
version: 0.4.0
status: done
created: 2026-12-20
---

# 🐛 Plan 180: Lorcana: "whenever you play a damaged or exerted character" observers miss a character that enters with lethal damage and is banished before triggers are processed
> Type: bug · Target: v0.4.0

## 🔍 Symptom & Reproduction
- **Observed:** Found in the BUG-136 lane (unreproduced with real cards): observers check the entering card's damage and exerted state at trigger processing (triggered-abilities/index.ts ~896-915), after the lethal entrant is already banished. Affects normal play too, not only Shift. Fix needs the state recorded at the play event (CR 6.7.9). Reproduce with a real observer card first.
- **Expected:** An observer such as Merida - Wisp Conjurer BECKON ("whenever another character of yours enters play exerted") triggers for a character that enters exerted with lethal damage and is banished by the game state check (CR 8.10.2, 1.8, 6.2.3).
- **Repro steps:** Merida in play; Shift a character onto an exerted base with lethal damage for it.

## 🩺 Root Cause
- **Culprit:** triggered-abilities/index.ts play-subject filters and target-resolver.ts passesFilter read the entrant's live state after the banish
- **Why:** the game state check runs before triggers are processed

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-20 BECKON draws for the lethal exerted entrant; a ready base gives no trigger
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-20 before 2 fail, after Merida 9 pass + engine 1 pass; project-board 19 pass
- **Fails if:** observers of characters still in play read anything but live state

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: Merida lethal test before: Expected 1 Received 0 (8 pass 1 fail); engine mock observer before: Expected 1 Received 0; ink/app c8a616eec (2026-12-20)
- [x] Step 2: Apply the fix
  > evidence: subjectStateAtPlay {exerted, damage} recorded on the play event, read only when the subject has left play; stripped from projected bag payloads (all views); lane executor; verifier (sonnet) PARTIAL: verified fail-before on fivem by reverting; self-trigger conditions gap filed as BUG-182 (2026-12-20)
- [x] Step 3: Verify suite is green
  > evidence: fivem at ink/app c8a616eec: engine 1680 pass / 1 fail (baseline); cards 11617 pass / 7 fail (generate-legacy-card-map, baseline); check-types types/engine/cards 0 errors (2026-12-20)
