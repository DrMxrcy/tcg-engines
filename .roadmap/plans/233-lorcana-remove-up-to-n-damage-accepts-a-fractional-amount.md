---
id: 233
title: Lorcana: "remove up to N damage" accepts a fractional amount
type: bug
version: 0.8.3
status: done
created: 2026-12-23
---

# 🐛 Plan 233: Lorcana: "remove up to N damage" accepts a fractional amount
> Type: bug · Target: v0.8.3

## 🔍 Symptom & Reproduction
- **Severity:** MEDIUM. Found by the 2026-12-22 adversarial review (.roadmap/notes/review-2026-12-22/).
- **Observed:** amount: 0.001 leaves fractional damage and counts as healed. Traced, not run.
- **Expected:** Only whole amounts are accepted.
- **Repro steps:** Answer a remove-damage prompt with amount 0.001.

## 🩺 Root Cause
- **Culprit:** lorcana-engine/src/runtime-moves/resolution/resolve-effect.ts:677
- **Why:** The check is only finite and not negative, and the handler does not round. The app cannot send it.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-24 resolution-amount tests: a fractional amount (0.001) is refused, 0 stays legal.
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 the new tests fail on the old engine, where 0.001 left fractional damage, and pass on b2c79d328 + 557cbb2f4.
- **Fails if:** amount 0 stops being a legal "up to" answer.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test and see it fail; close the item if it cannot fail
  > evidence: Reproduction test seen failing on the old code: the new tests fail on the old engine, where 0.001 left fractional damage, and pass on b2c79d328 + 557cbb2f4. (2026-12-24)
- [x] Step 2: Require an integer.
  > evidence: Amounts in effect and bag answers must be whole numbers. Whole out-of-range bag values are still capped, as an existing Baymax test requires. (2026-12-24)
- [x] Step 3: Run the engine, card and adapter suites, types and lint on fivem; no new failures
  > evidence: Full run of ink/app b339323fa on fivem 2026-12-24: engine 1902 pass / 0 fail, cards 12051 / 0, server adapter 53 / 0, check-types 0 errors, vp fmt and lint clean. (2026-12-24)
