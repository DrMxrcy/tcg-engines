---
id: 315
title: Lorcana: a clock that runs backwards gives a player extra time
type: bug
version: 0.8.5
status: planned
created: 2026-12-24
---

# 🐛 Plan 315: Lorcana: a clock that runs backwards gives a player extra time
> Type: bug · Target: v0.8.5

## 🔍 Symptom & Reproduction
- **Observed:** Adversarial review of 2026-12-24, finding 22 ([triage](../notes/2026-12-24-adversarial-review-890e74980-triage.md)). Read in the code at ink/app 35bdfceb1, not reproduced yet; paths under lorcana-engine/src unless noted. time-control.ts:56 uses now minus start with no lower limit. grantPriority (:230) also restarts the clock without charging the time before it, and opens the window for the priority holder instead of the player who must choose.
- **Expected:** Time never goes up from a settlement, and the player who must act is charged.
- **Repro steps:** Settle with an earlier time; grant priority after 10 seconds; grant it while another player has a pending choice.

## 🩺 Root Cause
- **Culprit:** core/runtime/time-control.ts settleClocks and grantPriority.
- **Why:** To be confirmed by the reproduction test.

## ✅ Acceptance
- **Passes when:** the three cases are tested in chess, priority and dynamic modes
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** the increment is added twice

## 🛠️ Checklist
- [ ] Step 1: Write a reproduction test; if the bug does not reproduce, record that with the test and stop
- [ ] Step 2: Apply the fix
- [ ] Step 3: Verify the engine, card and adapter suites and check-types are green on fivem
