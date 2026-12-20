---
id: 185
title: Lorcana: engine-internal eventSnapshot fields (zonesAtTrigger, subjectStateAtPlay) reach every viewer through projected pendingEffects
type: bug
version: 0.4.0
status: done
created: 2026-12-20
---

# 🐛 Plan 185: Lorcana: engine-internal eventSnapshot fields (zonesAtTrigger, subjectStateAtPlay) reach every viewer through projected pendingEffects
> Type: bug · Target: v0.4.0

## 🔍 Symptom & Reproduction
- **Observed:** Found in the v0.4.0 review: only bagEffects go through sanitizeProjectedBagPayload (project-board.ts ~422-427, ~1078). pendingEffects[].payload (core/engine/projection.ts ~621-628) keeps resolutionInput.eventSnapshot (cloned by createPendingActionEffect, pending-action-effects.ts ~218), and non-choosers only get redactHiddenCardReferences, which removes card ids but not zone strings. Any suspended trigger leaks zone keys such as hand:p2 to both seats and the judge. Regression of BUG-163/BUG-180.
- **Expected:** Engine-internal eventSnapshot fields never reach any viewer (players or judge) through any projected payload.
- **Repro steps:** A triggered ability suspends (opponent scry from a quest trigger); read the projected pendingEffects for P1, P2 and the judge.

## 🩺 Root Cause
- **Culprit:** project-board.ts projected pendingEffects payloads without sanitizeProjectedBagPayload
- **Why:** BUG-163/BUG-180 only stripped bagEffects

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-20 no zonesAtTrigger or subjectStateAtPlay in pendingEffects for P1, P2 or the judge
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-20 before 1 fail, after 20 pass (project-board + lethal-entrant tests)
- **Fails if:** prompts (selectionContext) or bag projection change

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: projection test before: payload held "zonesAtTrigger":{"source":"play:player_one",...} (1 fail); ink/app df0b7bbed (2026-12-20)
- [x] Step 2: Apply the fix
  > evidence: pendingEffects payloads pass through the existing sanitizeProjectedBagPayload before redaction (1 line + 5 changed); lane executor; parent self-review of the diff; found by the v0.4.0 version review (verifier); filterMatchView/playerView unfiltered G filed as BUG-190 (2026-12-20)
- [x] Step 3: Verify suite is green
  > evidence: fivem at ink/app df0b7bbed: engine 1683 pass / 1 fail (baseline); cards 11619 pass / 7 fail (generate-legacy-card-map, baseline); check-types types/engine/cards 0 errors (2026-12-20)
