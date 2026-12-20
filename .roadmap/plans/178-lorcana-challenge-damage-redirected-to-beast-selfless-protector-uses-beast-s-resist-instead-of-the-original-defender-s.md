---
id: 178
title: Lorcana: challenge damage redirected to Beast - Selfless Protector uses Beast's Resist instead of the original defender's
type: bug
version: 0.4.0
status: done
created: 2026-12-20
---

# 🐛 Plan 178: Lorcana: challenge damage redirected to Beast - Selfless Protector uses Beast's Resist instead of the original defender's
> Type: bug · Target: v0.4.0

## 🔍 Symptom & Reproduction
- **Observed:** Found in BUG-168 lane: challenge.ts:180-236 and the preview in challenge-rules.ts:1233-1288 apply Resist from the final target (Beast) after the redirect, not the original one. Effect damage was fixed in BUG-168 (redirectedDamage reduced by the original target's Resist; counters put on Beast ignore Beast's Resist, CR 8.8.3).
- **Expected:** Challenge damage redirected to Beast - Selfless Protector is reduced by the original target's Resist; Beast takes the rest as put counters and its own Resist does not apply (CR 8.8.3).
- **Repro steps:** Ally with Resist +1 next to Beast is challenged for 3.

## 🩺 Root Cause
- **Culprit:** challenge.ts resolveChallengeDamage and challenge-rules.ts computeChallengeDamageResult: finalizeChallengeDamageAmount called with the final target
- **Why:** Resist and damage restrictions were read from the card receiving the redirect, not the card hit

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-20 Beast takes 2 when the ally with Resist +1 is challenged for 3; Beast's own Resist does not reduce counters
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-20 before 2 fail, after 7 pass; 10 engine challenge files 33 pass
- **Fails if:** a challenge with no redirect changes

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: 2 new tests before: Expected 2 Received 3; Expected 3 Received 2 (5 pass 2 fail); ink/app 64affc325 (2026-12-20)
- [x] Step 2: Apply the fix
  > evidence: original attacker/defender passed to finalizeChallengeDamageAmount in the real challenge and the preview (+6/-4 each); lane executor; verifier (sonnet) CONFIRMED (low: preview skips Beast's own cant-be-dealt-damage check, rare) (2026-12-20)
- [x] Step 3: Verify suite is green
  > evidence: fivem at ink/app ad9d8fdbc (batch: 178,163,177): engine 1679 pass / 1 fail (baseline); cards 11598 pass / 7 fail (generate-legacy-card-map, baseline); check-types types/engine/cards 0 errors (2026-12-20)
