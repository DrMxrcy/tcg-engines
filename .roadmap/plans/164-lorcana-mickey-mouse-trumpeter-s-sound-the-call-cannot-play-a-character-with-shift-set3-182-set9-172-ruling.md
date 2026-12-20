---
id: 164
title: Lorcana: Mickey Mouse - Trumpeter's Sound the Call cannot play a character with Shift (set3-182, set9-172 ruling)
type: bug
version: 0.4.0
status: done
created: 2026-12-19
---

# 🐛 Plan 164: Lorcana: Mickey Mouse - Trumpeter's Sound the Call cannot play a character with Shift (set3-182, set9-172 ruling)
> Type: bug · Target: v0.4.0

## 🔍 Symptom & Reproduction
- **Observed:** Ruling: the free play may use Shift. Engine rejects the Shift base (INVALID_ACTION_TARGET); the play-card effect has no playMethod, so only a normal free play exists. Skipped tests: 003/characters/182-mickey-mouse-trumpeter.test.ts:151, 009/characters/172-mickey-mouse-trumpeter.test.ts:80 (found in CHORE-121)
- **Expected:** Mickey Mouse - Trumpeter's Sound the Call can play a character for free with Shift onto a base in play (ruling).
- **Repro steps:** Base character in play, Shift character in hand; activate Sound the Call choosing the Shift play.

## 🩺 Root Cause
- **Culprit:** card data (003/182, 003/220, 009/172): no playMethod
- **Why:** the engine supports Shift on free plays (playMethod "either", used by Syndrome) but the card never set it

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-20 free Shift play succeeds and the base is under the new card; normal free play still works
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-20 before 2 fail, after 11 pass
- **Fails if:** a normal free play from Sound the Call changes

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: 2 ruling tests before: INVALID_ACTION_TARGET "Target t000004 is not a legal target" (8 pass 2 fail); ink/app b5a63f6d8 (2026-12-20)
- [x] Step 2: Apply the fix
  > evidence: playMethod "either" on the 3 Trumpeter printings; lane executor; parent self-review (card data only) (2026-12-20)
- [x] Step 3: Verify suite is green
  > evidence: fivem at ink/app b5a63f6d8 (batch: 175,168,164): engine 1678 pass / 1 fail (baseline); cards 11591 pass / 7 fail (generate-legacy-card-map, baseline); check-types engine/cards 0 errors (2026-12-20)
