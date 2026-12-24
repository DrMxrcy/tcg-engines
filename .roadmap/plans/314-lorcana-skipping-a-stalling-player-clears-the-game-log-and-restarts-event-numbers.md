---
id: 314
title: Lorcana: skipping a stalling player clears the game log and restarts event numbers
type: bug
version: 0.8.5
status: done
created: 2026-12-24
bugsFound: 350
---

# 🐛 Plan 314: Lorcana: skipping a stalling player clears the game log and restarts event numbers
> Type: bug · Target: v0.8.5

## 🔍 Symptom & Reproduction
- **Observed:** Adversarial review of 2026-12-24, finding 9 ([triage](../notes/2026-12-24-adversarial-review-890e74980-triage.md)). Read in the code at ink/app 35bdfceb1, not reproduced yet; paths under lorcana-engine/src unless noted. lorcana-server-engine.ts (server adapter) resetPlayerTimeAfterSkip loads a whole state. The review says this clears logs and events and leaves the undo history. time-control.ts:605-617 does not move the start time of the running clock.
- **Expected:** Only the clock changes; the skipped player gets their full reset time and undo cannot revert it.
- **Repro steps:** Skip the active player, then read the log, the next event number, undo and the clock.

## 🩺 Root Cause
- **Culprit:** lorcana-server-adapter resetPlayerTimeAfterSkip, core/runtime/time-control.ts:586.
- **Why:** The skip loaded a whole new state, which replaced the logs, the events and the undo history; the time before the skip was then charged too.

## ✅ Acceptance
- **Passes when:** log and event numbers go on, undo does not restore the old clock, and no time from before the skip is charged
  > accepted: 2026-12-24 bun test of the item's test files on fivem: 9 fail on the v0.8.4 code (24716f4c5), 92 pass and 0 fail at ink/app e78bcd69e
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 bun test of the item's test files on fivem: 9 fail on the v0.8.4 code (24716f4c5), 92 pass and 0 fail at ink/app e78bcd69e
- **Fails if:** the timeout count is raised twice

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test; if the bug does not reproduce, record that with the test and stop
  > evidence: bun test of the item's test files on fivem: 9 fail on the v0.8.4 code (24716f4c5), 92 pass and 0 fail at ink/app e78bcd69e (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: bun test of the item's test files on fivem: 9 fail on the v0.8.4 code (24716f4c5), 92 pass and 0 fail at ink/app e78bcd69e (2026-12-24)
- [x] Step 3: Verify the engine, card and adapter suites and check-types are green on fivem
  > evidence: fivem at ink/app e78bcd69e: engine 2027 pass, cards 12287, server adapter 58, interaction 61, types 78, simulator 1620, 0 fail; check-types clean. Self-reviewed for spec and quality; the high-risk plans also had one independent review by a different model. (2026-12-24)
