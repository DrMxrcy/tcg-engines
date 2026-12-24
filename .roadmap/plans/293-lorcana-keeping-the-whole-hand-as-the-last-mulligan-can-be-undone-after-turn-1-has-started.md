---
id: 293
title: Lorcana: keeping the whole hand as the last mulligan can be undone after turn 1 has started
type: bug
version: 0.8.5
status: done
created: 2026-12-24
---

# 🐛 Plan 293: Lorcana: keeping the whole hand as the last mulligan can be undone after turn 1 has started
> Type: bug · Target: v0.8.5

## 🔍 Symptom & Reproduction
- **Observed:** Adversarial review of 2026-12-24, finding 22 ([triage](../notes/2026-12-24-adversarial-review-890e74980-triage.md)). Read in the code at ink/app 35bdfceb1, not reproduced yet; paths under lorcana-engine/src unless noted. alter-hand.ts sets no barrier of its own. With 0 cards nothing is drawn or shuffled, so the move stays undoable.
- **Expected:** A mulligan decision is final, whatever the number of cards.
- **Repro steps:** The last player keeps their hand, the main game starts, then undo.

## 🩺 Root Cause
- **Culprit:** runtime-moves/moves/setup/alter-hand.ts execute.
- **Why:** Keeping the whole hand draws and shuffles nothing, so nothing set a barrier.

## ✅ Acceptance
- **Passes when:** the 0-card mulligan cannot be undone by either player
  > accepted: 2026-12-24 bun test of the item's test files on fivem: 1 fail on the v0.8.4 code (24716f4c5), 16 pass and 0 fail at ink/app e78bcd69e
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 bun test of the item's test files on fivem: 1 fail on the v0.8.4 code (24716f4c5), 16 pass and 0 fail at ink/app e78bcd69e
- **Fails if:** undo in the main game stops working on turn 1

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test; if the bug does not reproduce, record that with the test and stop
  > evidence: bun test of the item's test files on fivem: 1 fail on the v0.8.4 code (24716f4c5), 16 pass and 0 fail at ink/app e78bcd69e (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: bun test of the item's test files on fivem: 1 fail on the v0.8.4 code (24716f4c5), 16 pass and 0 fail at ink/app e78bcd69e (2026-12-24)
- [x] Step 3: Verify the engine, card and adapter suites and check-types are green on fivem
  > evidence: fivem at ink/app e78bcd69e: engine 2027 pass, cards 12287, server adapter 58, interaction 61, types 78, simulator 1620, 0 fail; check-types clean. Self-reviewed for spec and quality; the high-risk plans also had one independent review by a different model. (2026-12-24)
