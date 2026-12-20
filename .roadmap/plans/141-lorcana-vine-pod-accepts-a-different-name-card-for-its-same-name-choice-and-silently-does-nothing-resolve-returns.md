---
id: 141
title: Lorcana: Vine Pod accepts a different-name card for its same-name choice and silently does nothing (resolve returns success)
type: bug
version: 0.4.0
status: done
created: 2026-12-19
---

# 🐛 Plan 141: Lorcana: Vine Pod accepts a different-name card for its same-name choice and silently does nothing (resolve returns success)
> Type: bug · Target: v0.4.0

## 🔍 Symptom & Reproduction
- **Observed:** Found by the CHORE-75 card-test fix round on ink/app stack: 013/items/107-vine-pod.test.ts:81-100, resolving with a card of a different name returns a successful command, no effect, card stays in hand. Should be rejected as an illegal choice. Same lenient pattern as composed-effect-resolver skipping non-candidate targets (see BUG-134 review).
- **Expected:** Vine Pod rejects a card whose name differs from the required name; the command fails and nothing moves.
- **Repro steps:** lorcana-cards/src/cards/013/items/107-vine-pod.test.ts:81-100: resolve with a different-name card returns success and does nothing.

## 🩺 Root Cause
- **Culprit:** resolver skips non-candidate targets silently (composed-effect-resolver lenient pattern).
- **Why:** lenient target handling.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-20 different-name pick rejected, card stays in hand, then the same-name pick plays it free
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-20 before 2 fail, after 7 pass
- **Fails if:** valid Vine Pod use changes.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: different-name tests before: "Expected command not to succeed, but received success" (5 pass 2 fail); ink/app 1f5dba50a (2026-12-20)
- [x] Step 2: Apply the fix
  > evidence: validatePlayCardEffectSelection (name-restricted filters, hand/discard/inkwell sources) called from validatePendingEffectParams for optional play-card selections; lane executor; verifier (sonnet) CONFIRMED (low: off-zone ids still left to the resolver; resolveBag path has no card exposed) (2026-12-20)
- [x] Step 3: Verify suite is green
  > evidence: fivem at ink/app d8d5795a7 (batch: 136,172,141,173,179): engine 1679 pass / 1 fail (baseline; LORCANA_STATIC_REGISTRY_VERIFY=1 also 1679/1); cards 11615 pass / 7 fail (generate-legacy-card-map, baseline); check-types types/engine/cards 0 errors (2026-12-20)
