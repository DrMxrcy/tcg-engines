---
id: 304
title: Lorcana: John Smith - Undaunted Protector blocks choosing him together with another character
type: bug
version: 0.8.5
status: done
created: 2026-12-24
bugsFound: 348
---

# 🐛 Plan 304: Lorcana: John Smith - Undaunted Protector blocks choosing him together with another character
> Type: bug · Target: v0.8.5

## 🔍 Symptom & Reproduction
- **Observed:** Adversarial review of 2026-12-24, finding 21 ([triage](../notes/2026-12-24-adversarial-review-890e74980-triage.md)). Read in the code at ink/app 35bdfceb1, not reproduced yet; paths under lorcana-engine/src unless noted. target-analysis.ts:296-320 refuses any selection with a character that is not a forced one, even when John Smith is chosen too.
- **Expected:** Settle from the card text and rulings; if he is chosen, other choices are free.
- **Repro steps:** An effect that chooses two characters: choose John Smith and another.

## 🩺 Root Cause
- **Culprit:** targeting/runtime/target-analysis.ts validateForcedEffectTargetSelection.
- **Why:** Any selection with another character was refused, also when he was chosen too.

## ✅ Acceptance
- **Passes when:** John Smith plus another is accepted, another alone is refused
  > accepted: 2026-12-24 bun test of the item's test files on fivem: 2 fail on the v0.8.4 code (24716f4c5), 14 pass and 0 fail at ink/app e78bcd69e
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 bun test of the item's test files on fivem: 2 fail on the v0.8.4 code (24716f4c5), 14 pass and 0 fail at ink/app e78bcd69e
- **Fails if:** he can be left out when he could be chosen

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test; if the bug does not reproduce, record that with the test and stop
  > evidence: bun test of the item's test files on fivem: 2 fail on the v0.8.4 code (24716f4c5), 14 pass and 0 fail at ink/app e78bcd69e (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: bun test of the item's test files on fivem: 2 fail on the v0.8.4 code (24716f4c5), 14 pass and 0 fail at ink/app e78bcd69e (2026-12-24)
- [x] Step 3: Verify the engine, card and adapter suites and check-types are green on fivem
  > evidence: fivem at ink/app e78bcd69e: engine 2027 pass, cards 12287, server adapter 58, interaction 61, types 78, simulator 1620, 0 fail; check-types clean. Self-reviewed for spec and quality; the high-risk plans also had one independent review by a different model. (2026-12-24)

## ⚖️ Rulings

- **Ruling (2026-12-24, agent):** John Smith has to be among the chosen characters if able. The other choices are then free (CR 6.7.3.3).
- **Ruling (2026-12-25, agent):** Discord check 2026-12-25: RAV_Kyle ruled on John Smith on 2026-02-20. The single, "up to" and Queen cases match the engine. Moved damage does not: BUG-390.
