---
id: 354
title: Lorcana: a host clock that jumps far back charges nobody until it catches up
type: bug
version: 0.8.6
status: done
created: 2026-12-24
foundIn: 315
---

# 🐛 Plan 354: Lorcana: a host clock that jumps far back charges nobody until it catches up
> Type: bug · Target: v0.8.6

## 🔍 Symptom & Reproduction
- **Observed:** Found by the v0.8.5 release review, read in the code (time-control.ts:58, 214). After a jump of one hour back, no reserve is used and no timeout can happen for an hour. Moving the start back would instead charge the whole hour when the clock is corrected, so decide on a limit first.
- **Expected:** After the host clock is set back the clock goes on from there, and the correction charges nobody.
- **Repro steps:** Set the host clock back one hour in a player's turn, wait, then correct it.

## 🩺 Root Cause
- **Culprit:** core/runtime/time-control.ts settleClocks.
- **Why:** The start of the turn stayed in the future, so no time was charged and no timeout could happen until the host clock caught up.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-24 after a jump back time runs at once, a player who never acts runs out of time, and the correction charges nobody
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 the tests fail on the old code and pass on the fix
- **Fails if:** a player gets a large amount of time, or is charged the hour when the clock is corrected.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: time-control.test.ts and lorcana-server-engine.timeout.test.ts: the tests with a host clock that went back fail on the old code (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: commit b8a62f655: followHostClock moves the start with the host clock; the decision is recorded as a ruling (2026-12-24)
- [x] Step 3: Verify suite is green
  > evidence: suites on fivem at ink/app 224855f6f: engine 2066 pass, cards 12302, server adapter 60, interaction 61, types 78, 0 fail; simulator 1623 pass, 0 fail; type checks clean on every commit (2026-12-24)

## ⚖️ Rulings

- **Ruling (2026-12-24, agent):** The clock goes on from the time the host clock was set back to, and the same step forward later is not charged. The engine cannot tell a corrected clock from a long wait, so if the clock is never corrected, one later interval at least as long as the step is charged that much less, once. Charging a player a correction of an hour would lose them the game, so the small gift is the safer error.
- **Ruling (2026-12-25, owner):** The owner approves the rulings above (2026-12-25). They are choices of the engine, not card rules, so there is no official answer to compare them with.
