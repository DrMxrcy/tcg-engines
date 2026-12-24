---
id: 236
title: Lorcana: the priority clock charges the same overtime again on every command
type: bug
version: 0.8.3
status: done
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
  > accepted: 2026-12-24 10 seconds over the limit costs 10 seconds of reserve however often the clock is settled.
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 priority-clock-double-charge.test.ts fails on the old engine and passes on 677bb7135.
- **Fails if:** chess or dynamic clocks change.

## 🛠️ Checklist
- [x] Step 1: Add the saved repro test and see it fail
  > evidence: Reproduction test seen failing on the old code: priority-clock-double-charge.test.ts fails on the old engine and passes on 677bb7135. (2026-12-24)
- [x] Step 2: Charge only the time since the last settlement and renew the window when the active player changes.
  > evidence: openPriorityWindow renews the window; only time since the last settlement is charged. Chess and dynamic clock tests are unchanged and pass. (2026-12-24)
- [x] Step 3: Run the engine, card and adapter suites, types and lint on fivem; no new failures
  > evidence: Full run of ink/app b339323fa on fivem 2026-12-24: engine 1902 pass / 0 fail, cards 12051 / 0, server adapter 53 / 0, check-types 0 errors, vp fmt and lint clean. (2026-12-24)

## ⚖️ Rulings

- **Ruling (2026-12-24, agent):** v0.8.3 release review, read only: a host that uses priority clocks and never calls grantPriority now sees reserve time run, because a command opens a window when there is none. Chess and dynamic clocks are not affected. Kept, and named in the pin handoff.
