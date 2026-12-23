---
id: 231
title: Lorcana: declining a later target prompt cancels a mandatory effect or drops the steps after it
type: bug
version: 0.8.3
status: planned
created: 2026-12-23
---

# 🐛 Plan 231: Lorcana: declining a later target prompt cancels a mandatory effect or drops the steps after it
> Type: bug · Target: v0.8.3

## 🔍 Symptom & Reproduction
- **Severity:** MEDIUM. Found by the 2026-12-22 adversarial review (.roadmap/notes/review-2026-12-22/).
- **Observed:** From step 2 on, a staged sequence is treated as optional and a decline drops the targets already chosen. Traced, not run.
- **Expected:** A mandatory step cannot be declined; declining a real "may" still runs the steps after it.
- **Repro steps:** Answer the second prompt of a mandatory two-target effect with resolveOptional: false.

## 🩺 Root Cause
- **Culprit:** lorcana-engine/src/runtime-moves/resolution/resolve-effect.ts:1348-1373, :1449
- **Why:** originatesFromOptional is taken from resolveOptional, which is forced to true when targets are sent. The decline path also skips the continuation.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** a real "you may" can no longer be declined.

## 🛠️ Checklist
- [ ] Step 1: Write a reproduction test and see it fail; close the item if it cannot fail
- [ ] Step 2: Carry the pending effect's own flag forward and run the continuation after a decline.
- [ ] Step 3: Run the engine, card and adapter suites, types and lint on fivem; no new failures
