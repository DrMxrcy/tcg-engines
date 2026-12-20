---
id: 131
title: Lorcana: an EACH_OPPONENT any-number discard never prompts the second opponent in a 3-player game
type: bug
version: 0.5.0
status: planned
created: 2026-12-19
foundIn: 99
---

# 🐛 Plan 131: Lorcana: an EACH_OPPONENT any-number discard never prompts the second opponent in a 3-player game
> Type: bug · Target: v0.4.0

## 🔍 Symptom & Reproduction
- **Observed:** Found by the BUG-109 executor: in a 3-player game the EACH_OPPONENT any-number discard prompts only the first opponent after it answers; reproduces on the old code with no targets. Multiplayer (pods) gap.
- **Expected:** An each-opponent any-number discard asks every opponent in turn order (CR 1.3.5.2, 6.7.6); each discards their own choice.
- **Repro steps:** 3-player game; play an each-opponent "discard any number" effect: only the first opponent is prompted.

## 🩺 Root Cause
- **Culprit:** lorcana-engine/src/runtime-moves/resolution/action-effects/discard-effect.ts per-player prompt loop.
- **Why:** 2-player assumption: one opponent prompt.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** 2-player discards change; BUG-109 tests regress.

## 🛠️ Checklist
- [ ] Step 1: Write a reproduction test
- [ ] Step 2: Apply the fix
- [ ] Step 3: Verify suite is green
