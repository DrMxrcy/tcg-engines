---
id: 233
title: Lorcana: "remove up to N damage" accepts a fractional amount
type: bug
version: 0.8.3
status: planned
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
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** amount 0 stops being a legal "up to" answer.

## 🛠️ Checklist
- [ ] Step 1: Write a reproduction test and see it fail; close the item if it cannot fail
- [ ] Step 2: Require an integer.
- [ ] Step 3: Run the engine, card and adapter suites, types and lint on fivem; no new failures
