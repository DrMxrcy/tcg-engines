---
id: 6
title: Lorcana card tests, group D: 3 tests assert an old event-log shape
type: bug
version: 0.1.0
status: done
created: 2026-12-03
---

# 🐛 Plan 6: Lorcana card tests, group D: 3 tests assert an old event-log shape
> Type: bug · Target: v0.1.0

## 🔍 Symptom & Reproduction
- **Observed:** 3 card tests fail on log shape only (group D): `013/characters/113` Carl Fredricksen - On the Move; `013/characters/093` Mother Gothel - Evil as Ever; `002/characters/077` Donald Duck - Perfect Gentleman.
- **Expected:** the tests assert the event log the engine produces now, with the game outcome unchanged.
- **Repro steps:** run the 3 test files at 6de59de1.

## 🩺 Root Cause
- **Culprit:** assertions on an old event-log shape (app RULES.md #750 exception; app findings note). Gameplay results are right.
- **Why:** the engine's log entries changed between e3200bad and 6de59de1. Not re-verified here.

## ✅ Acceptance
- **Passes when:** the 3 tests pass asserting the current log shape and the same game outcome
  > accepted: 2026-12-03 6a0255db6: 3 tests pass on the current log shape, outcome assertions unchanged
- **Fails if:** any outcome assertion is weakened or removed
- **Note:** test-only; upstream branch only with owner OK.
  > accepted: 2026-12-03 branch local only, not pushed or posted

## Context (app side)
- Consumer: illumineer.ink, /Users/jp/Desktop/Dev/project-ink. Pin file `.tcg-engines-pin`, source `.tcg-engines-repo`; RULES.md "Moving the pin".
- Plan #960 (verify every supported card ability), `.roadmap/plans/960-*.md`; handoff `.roadmap/notes/2026-12-03-960-engine-pin-handoff.md`.

## 🛠️ Checklist
- [x] Step 1: Diff expected vs actual log for each test -> target: the 3 card test files
  > evidence: log keys now end in ".named" (optionalSelection.rejected.named / accepted.named) with abilityName; outcomes identical (agent diff, parent-checked). (2026-12-03)
- [x] Step 2: Update the log assertions -> target: the 3 card test files
  > evidence: fix/lorcana-event-log-shape-tests 6a0255db6: 3 log assertions updated; 17 pass 0 fail; types 0. (2026-12-03)
- [x] Step 3: Verify: card suite fail count drops by 3, engine suite unchanged
  > evidence: hp bun, branches 3+4+6 applied together on 6de59de1c: cards 10562 pass / 11 fail (baseline 36; 24 unique names gone = 25 tests, One Jump Ahead named twice), 0 new; engine 1371 / 2 unchanged (2026-12-03)
