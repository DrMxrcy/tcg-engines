---
id: 214
title: Lorcana: the bot activates abilities such as Sugar Rush Speedway - Starting Line without a target
type: bug
version: 0.7.0
status: done
created: 2026-12-22
foundIn: 209
---

# 🐛 Plan 214: Lorcana: the bot activates abilities such as Sugar Rush Speedway - Starting Line without a target
> Type: bug · Target: v0.7.0

## 🔍 Symptom & Reproduction
- **Observed:** Introduced by plan 209 (ink/app e0428a6c9). An activation carries no yes or no, so the targetless decline became an activation without targets, ranked first. Found by the Fable review, reproduced by a test.
- **Expected:** Every activation the bot considers names its targets when the ability has legal targets.
- **Repro steps:** Put a character at Sugar Rush Speedway - Starting Line with another location in play and list the bot's activations (005/locations/135 test).

## 🩺 Root Cause
- **Culprit:** `enumerateActivateAbilityCandidates` in `automation/planner.ts`.
- **Why:** Plan 209 keeps one decline without targets. Activations carry no yes or no, so that decline became "use the ability without targets" and ranked first.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-22 new test in 005/locations/135 fails before, passes after; final gate on ink/app 43af13169 (fivem): engine 1874 pass/1 known fail, cards 11948 pass/7 known fail, adapter 52 pass, types clean; 2-player 1 of 200 games plays differently, 3/4-seat 500 of 500 games won without issues
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-22 new test in 005/locations/135 fails before, passes after
- **Fails if:** an ability the bot could use before is no longer offered.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: new test in 005/locations/135 fails before, passes after (2026-12-22)
- [x] Step 2: Apply the fix
  > evidence: 43af13169; rechecked by an independent Fable reviewer: candidate set equals v0.6.0 (2026-12-22)
- [x] Step 3: Verify suite is green
  > evidence: final gate on ink/app 43af13169 (fivem): engine 1874 pass/1 known fail, cards 11948 pass/7 known fail, adapter 52 pass, types clean; 2-player 1 of 200 games plays differently, 3/4-seat 500 of 500 games won without issues (2026-12-22)
