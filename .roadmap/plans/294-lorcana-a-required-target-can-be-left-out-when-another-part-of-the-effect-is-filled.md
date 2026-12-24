---
id: 294
title: Lorcana: a required target can be left out when another part of the effect is filled
type: bug
version: 0.8.5
status: done
created: 2026-12-24
---

# 🐛 Plan 294: Lorcana: a required target can be left out when another part of the effect is filled
> Type: bug · Target: v0.8.5

## 🔍 Symptom & Reproduction
- **Observed:** Adversarial review of 2026-12-24, finding 17 ([triage](../notes/2026-12-24-adversarial-review-890e74980-triage.md)). Read in the code at ink/app 35bdfceb1, not reproduced yet; paths under lorcana-engine/src unless noted. target-analysis.ts:2145 fitsCardSlots checks only the maximum of each part, and :2179 allowPartialSelection counts player ids as cards.
- **Expected:** A required part that can be filled must be filled before a later one; player targets do not count as cards.
- **Repro steps:** An effect with a required first part and an optional second part, answered with a card legal only for the second. Then a player target plus two card parts.

## 🩺 Root Cause
- **Culprit:** targeting/runtime/target-analysis.ts:2145-2192 (from plan 249, c118b4496).
- **Why:** The check compared an answer only with the maximum of each part, and counted chosen players as cards.

## ✅ Acceptance
- **Passes when:** both repro answers are refused and the legal ones still pass
  > accepted: 2026-12-24 bun test of the item's test files on fivem: 4 fail on the v0.8.4 code (24716f4c5), 4 pass and 0 fail at ink/app e78bcd69e
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 bun test of the item's test files on fivem: 4 fail on the v0.8.4 code (24716f4c5), 4 pass and 0 fail at ink/app e78bcd69e
- **Fails if:** an effect whose first part has no legal target can no longer resolve

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test; if the bug does not reproduce, record that with the test and stop
  > evidence: bun test of the item's test files on fivem: 4 fail on the v0.8.4 code (24716f4c5), 4 pass and 0 fail at ink/app e78bcd69e (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: bun test of the item's test files on fivem: 4 fail on the v0.8.4 code (24716f4c5), 4 pass and 0 fail at ink/app e78bcd69e (2026-12-24)
- [x] Step 3: Verify the engine, card and adapter suites and check-types are green on fivem
  > evidence: fivem at ink/app e78bcd69e: engine 2027 pass, cards 12287, server adapter 58, interaction 61, types 78, simulator 1620, 0 fail; check-types clean. Self-reviewed for spec and quality; the high-risk plans also had one independent review by a different model. (2026-12-24)
