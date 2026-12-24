---
id: 292
title: Lorcana: a shuffle can be undone
type: bug
version: 0.8.5
status: done
created: 2026-12-24
---

# 🐛 Plan 292: Lorcana: a shuffle can be undone
> Type: bug · Target: v0.8.5

## 🔍 Symptom & Reproduction
- **Observed:** Adversarial review of 2026-12-24, finding 22 ([triage](../notes/2026-12-24-adversarial-review-890e74980-triage.md)). Read in the code at ink/app 35bdfceb1, not reproduced yet; paths under lorcana-engine/src unless noted. match-runtime.utils.ts:199 passes the raw random source to the zone operations, so shuffle and shuffleBottom set no undo barrier.
- **Expected:** A move that shuffled a deck cannot be undone.
- **Repro steps:** Resolve an effect that only shuffles, then ask canUndo. Repeat with a faceup top card.

## 🩺 Root Cause
- **Culprit:** match-runtime.utils.ts:194-199, zone-operations.ts shuffle and shuffleBottom.
- **Why:** The zone operations used the raw random source, which does not set an undo barrier.

## ✅ Acceptance
- **Passes when:** shuffle and shuffleBottom both block undo
  > accepted: 2026-12-24 bun test of the item's test files on fivem: 8 fail on the v0.8.4 code (24716f4c5), 55 pass and 0 fail at ink/app e78bcd69e
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 bun test of the item's test files on fivem: 8 fail on the v0.8.4 code (24716f4c5), 55 pass and 0 fail at ink/app e78bcd69e
- **Fails if:** the same seed gives a different shuffle than before

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test; if the bug does not reproduce, record that with the test and stop
  > evidence: bun test of the item's test files on fivem: 8 fail on the v0.8.4 code (24716f4c5), 55 pass and 0 fail at ink/app e78bcd69e (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: bun test of the item's test files on fivem: 8 fail on the v0.8.4 code (24716f4c5), 55 pass and 0 fail at ink/app e78bcd69e (2026-12-24)
- [x] Step 3: Verify the engine, card and adapter suites and check-types are green on fivem
  > evidence: fivem at ink/app e78bcd69e: engine 2027 pass, cards 12287, server adapter 58, interaction 61, types 78, simulator 1620, 0 fail; check-types clean. Self-reviewed for spec and quality; the high-risk plans also had one independent review by a different model. (2026-12-24)
