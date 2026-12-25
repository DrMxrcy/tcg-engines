---
id: 355
title: Lorcana: the bot never moves to a location when it has to pay with ink drops
type: bug
version: 0.8.6
status: done
created: 2026-12-24
foundIn: 312
---

# 🐛 Plan 355: Lorcana: the bot never moves to a location when it has to pay with ink drops
> Type: bug · Target: v0.8.6

## 🔍 Symptom & Reproduction
- **Observed:** Found by the v0.8.5 release review, read in the code (move-character-to-location.ts:550, planner.ts:3369). Older than v0.8.5.
- **Expected:** The bot offers a move to a location that it can pay with ink drops.
- **Repro steps:** One ready ink and one ink drop, a character, and a location with move cost 2.

## 🩺 Root Cause
- **Culprit:** automation/planner.ts enumerateMoveCharacterToLocationCandidates.
- **Why:** The bot first asked the general availability check, which counts ready ink only, and stopped there.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-24 a move that needs ink drops is offered with the smallest number of drops, and without drops when ready ink is enough
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 the tests fail on the old code and pass on the fix
- **Fails if:** the bot spends ink drops while ready ink is enough.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: bot-offers.test.ts "the bot's move to a location": two of four cases fail on the old code (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: commit f059e7676 (2026-12-24)
- [x] Step 3: Verify suite is green
  > evidence: suites on fivem at ink/app 224855f6f: engine 2066 pass, cards 12302, server adapter 60, interaction 61, types 78, 0 fail; simulator 1623 pass, 0 fail; type checks clean on every commit (2026-12-24)
