---
id: 131
title: Lorcana: an EACH_OPPONENT any-number discard never prompts the second opponent in a 3-player game
type: bug
version: 0.5.0
status: done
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
  > accepted: 2026-12-20 player three gets their own prompt after player two answers; chosenBy you prompts once per opponent
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-20 before 3 fail, after 19 pass (with BUG-109 files)
- **Fails if:** 2-player discards change; BUG-109 tests regress.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: 3-player tests before: "Expected player_three's discard choice" (3 fail); ink/app 01bd4fb8e (2026-12-20)
- [x] Step 2: Apply the fix
  > evidence: discard-effect.ts resolves EACH_OPPONENT as each-player excluding self (CR 6.7.6 order); shared alias left for FEAT-145; lane executor; parent self-review (5-line hunk) (2026-12-20)
- [x] Step 3: Verify suite is green
  > evidence: fivem at ink/app 863a98010 (batch: 131,149,150,162,186): engine 1688 pass / 1 fail (baseline); cards 11625 pass / 7 fail (generate-legacy-card-map, baseline); check-types types/engine/cards 0 errors (2026-12-20)
