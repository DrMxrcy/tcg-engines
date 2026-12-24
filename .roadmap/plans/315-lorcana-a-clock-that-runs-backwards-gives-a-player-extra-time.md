---
id: 315
title: Lorcana: a clock that runs backwards gives a player extra time
type: bug
version: 0.8.5
status: done
created: 2026-12-24
bugsFound: 354
---

# 🐛 Plan 315: Lorcana: a clock that runs backwards gives a player extra time
> Type: bug · Target: v0.8.5

## 🔍 Symptom & Reproduction
- **Observed:** Adversarial review of 2026-12-24, finding 22 ([triage](../notes/2026-12-24-adversarial-review-890e74980-triage.md)). Read in the code at ink/app 35bdfceb1, not reproduced yet; paths under lorcana-engine/src unless noted. time-control.ts:56 uses now minus start with no lower limit. grantPriority (:230) also restarts the clock without charging the time before it, and opens the window for the priority holder instead of the player who must choose.
- **Expected:** Time never goes up from a settlement, and the player who must act is charged.
- **Repro steps:** Settle with an earlier time; grant priority after 10 seconds; grant it while another player has a pending choice.

## 🩺 Root Cause
- **Culprit:** core/runtime/time-control.ts settleClocks and grantPriority.
- **Why:** A time before the last settlement moved the start of the clock back, and granting priority did not charge the player who was on it. The independent review also found the priority window anchored on that earlier time.

## ✅ Acceptance
- **Passes when:** the three cases are tested in chess, priority and dynamic modes
  > accepted: 2026-12-24 bun test of the item's test files on fivem: 9 fail on the v0.8.4 code (24716f4c5), 92 pass and 0 fail at ink/app e78bcd69e
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 bun test of the item's test files on fivem: 9 fail on the v0.8.4 code (24716f4c5), 92 pass and 0 fail at ink/app e78bcd69e
- **Fails if:** the increment is added twice

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test; if the bug does not reproduce, record that with the test and stop
  > evidence: bun test of the item's test files on fivem: 9 fail on the v0.8.4 code (24716f4c5), 92 pass and 0 fail at ink/app e78bcd69e (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: bun test of the item's test files on fivem: 9 fail on the v0.8.4 code (24716f4c5), 92 pass and 0 fail at ink/app e78bcd69e (2026-12-24)
- [x] Step 3: Verify the engine, card and adapter suites and check-types are green on fivem
  > evidence: fivem at ink/app e78bcd69e: engine 2027 pass, cards 12287, server adapter 58, interaction 61, types 78, simulator 1620, 0 fail; check-types clean. Self-reviewed for spec and quality; the high-risk plans also had one independent review by a different model. (2026-12-24)
