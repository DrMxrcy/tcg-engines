---
id: 236
title: Lorcana: the priority clock charges the same overtime again on every command
type: bug
version: 0.8.3
status: planned
created: 2026-12-23
---

# 🐛 Plan 236: Lorcana: the priority clock charges the same overtime again on every command
> Type: bug · Target: v0.8.3

## 🔍 Symptom & Reproduction
- **Severity:** MEDIUM. Found by the 2026-12-22 adversarial review (.roadmap/notes/review-2026-12-22/).
- **Observed:** 10 seconds over the limit costs 19 seconds of reserve. Reproduced 2026-12-22.
- **Expected:** Each second of overtime is charged once and one timeout is counted per window.
- **Repro steps:** Settle the clock twice in one overdue window.
- **Repro test:** priority-clock-double-charge.test.ts in .roadmap/notes/review-2026-12-22/; goes in lorcana-engine/src/core/runtime/

## 🩺 Root Cause
- **Culprit:** lorcana-engine/src/core/runtime/time-control.ts:141
- **Why:** The full overage from the original deadline is charged on each settlement, rejected commands included. The app uses its own clocks.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** chess or dynamic clocks change.

## 🛠️ Checklist
- [ ] Step 1: Add the saved repro test and see it fail
- [ ] Step 2: Charge only the time since the last settlement and renew the window when the active player changes.
- [ ] Step 3: Run the engine, card and adapter suites, types and lint on fivem; no new failures
