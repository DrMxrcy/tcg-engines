---
id: 309
title: Lorcana: cards put under Mickey Mouse - Bob Cratchit from the discard may not count as leaving it (Kristoff - Icy Explorer)
type: bug
version: 0.8.5
status: done
created: 2026-12-24
---

# 🐛 Plan 309: Lorcana: cards put under Mickey Mouse - Bob Cratchit from the discard may not count as leaving it (Kristoff - Icy Explorer)
> Type: bug · Target: v0.8.5

## 🔍 Symptom & Reproduction
- **Observed:** Adversarial review of 2026-12-24, finding 21 ([triage](../notes/2026-12-24-adversarial-review-890e74980-triage.md)). Read in the code at ink/app 35bdfceb1, not reproduced yet; paths under lorcana-engine/src unless noted. move-cards-from-under-effect.ts:239-249 moves cards already in the discard without recording that they left it, unlike the paths fixed in plan 255.
- **Expected:** "A card leaves your discard" triggers.
- **Repro steps:** Kristoff in play, then Bob Cratchit's ability moves cards from the discard.

## 🩺 Root Cause
- **Culprit:** action-effects/move-cards-from-under-effect.ts:235-250.
- **Why:** The cards were moved without the record that they left the discard.

## ✅ Acceptance
- **Passes when:** Kristoff triggers, once or per card as printed
  > accepted: 2026-12-24 bun test of the item's test files on fivem: 1 fail on the v0.8.4 code (24716f4c5), 9 pass and 0 fail at ink/app e78bcd69e
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 bun test of the item's test files on fivem: 1 fail on the v0.8.4 code (24716f4c5), 9 pass and 0 fail at ink/app e78bcd69e
- **Fails if:** cards that never reached the discard also trigger

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test; if the bug does not reproduce, record that with the test and stop
  > evidence: bun test of the item's test files on fivem: 1 fail on the v0.8.4 code (24716f4c5), 9 pass and 0 fail at ink/app e78bcd69e (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: bun test of the item's test files on fivem: 1 fail on the v0.8.4 code (24716f4c5), 9 pass and 0 fail at ink/app e78bcd69e (2026-12-24)
- [x] Step 3: Verify the engine, card and adapter suites and check-types are green on fivem
  > evidence: fivem at ink/app e78bcd69e: engine 2027 pass, cards 12287, server adapter 58, interaction 61, types 78, simulator 1620, 0 fail; check-types clean. Self-reviewed for spec and quality; the high-risk plans also had one independent review by a different model. (2026-12-24)
