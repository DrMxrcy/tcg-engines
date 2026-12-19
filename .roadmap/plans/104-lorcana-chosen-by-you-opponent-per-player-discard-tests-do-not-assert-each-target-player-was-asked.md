---
id: 104
title: Lorcana: chosen-by-you/opponent per-player discard tests do not assert each target player was asked
type: bug
version: 0.3.0
status: done
created: 2026-12-19
foundIn: 99
---

# 🐛 Plan 104: Lorcana: chosen-by-you/opponent per-player discard tests do not assert each target player was asked
> Type: bug · Target: v0.3.0

## 🔍 Symptom & Reproduction
- **Observed:** v0.2.0 review: the three chosen-by cases in discard-zero-minimum-per-player.test.ts only check the effect ends; a skipped second prompt would still pass.
- **Expected:** The chosen-by-you and chosen-by-opponent per-player discard tests assert that each target player's choice is prompted (once per target player, right chooser, 0..hand range), so a skipped second prompt fails the test.
- **Repro steps:** In `discard-zero-minimum-per-player.test.ts` (BUG-99), make the chosen-by cases record each pending prompt (chooser, target player, min/max) and assert the full sequence.

## 🩺 Root Cause
- **Culprit:** Test-only gap in BUG-99 branch 1fad28e61: the three chosen-by cases only assert the effect ends.
- **Why:** The tests were written to catch the infinite loop, not a skipped prompt.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-19 mutation skipping 2nd target now fails the chosen-by test (verifier mutations A-D caught)
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-19 old test passes under mutation, new fails; unmutated 6 pass 0 fail
- **Fails if:** the strengthened tests pass on code that skips a target player's prompt (must be shown failing on a mutated discard-effect.ts), or any existing discard test changes.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: mutated discard-effect.ts (skip 2nd target): old test passes, new chosen-by test fails (Expected 6 prompts, Received 0); verifier mutations A-D all caught (2026-12-19)
- [x] Step 2: Apply the fix
  > evidence: test-only c4f4bb9c7 (stack aa0d4e5c8): three chosen-by cases assert full prompt sequence; 6 pass 0 fail, with discard-effect.test.ts 12 pass (2026-12-19)
- [x] Step 3: Verify suite is green
  > evidence: stack 683335320: check-types 3 pkgs exit 0; engine 1571 pass/1 fail, cards 11027 pass/7 fail, 0 new vs baseline; fuzz 60/60 winner GATE PASS; two independent Sonnet verifier passes (2026-12-19)
