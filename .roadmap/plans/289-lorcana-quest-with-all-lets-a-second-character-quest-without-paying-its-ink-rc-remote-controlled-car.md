---
id: 289
title: Lorcana: "quest with all" lets a second character quest without paying its ink (RC - Remote-Controlled Car)
type: bug
version: 0.8.5
status: planned
created: 2026-12-24
---

# 🐛 Plan 289: Lorcana: "quest with all" lets a second character quest without paying its ink (RC - Remote-Controlled Car)
> Type: bug · Target: v0.8.5

## 🔍 Symptom & Reproduction
- **Observed:** Adversarial review of 2026-12-24, finding 5 ([triage](../notes/2026-12-24-adversarial-review-890e74980-triage.md)). Read in the code at ink/app 35bdfceb1, not reproduced yet; paths under lorcana-engine/src unless noted. quest.ts:471 lists the characters once and quests them all without checking again. static-restriction-bypass.ts:22 says it does not check the available ink.
- **Expected:** Each character quests only if it can at that moment and its cost is paid.
- **Repro steps:** Two RC cars and one ready ink: quest with all, then count exerted ink and lore.

## 🩺 Root Cause
- **Culprit:** quest.ts:471-477.
- **Why:** To be confirmed by the reproduction test.

## ✅ Acceptance
- **Passes when:** one ready ink pays for one RC car only
- **Passes when:** the recorded ruling on triggers between quests has a test
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** quest with all stops working on a board with no costs or triggers

## 🛠️ Checklist
- [ ] Step 1: Settle from the Comprehensive Rules what quest with all does when the first quest puts a trigger in the bag, and record the ruling
- [ ] Step 2: Write a reproduction test; if the bug does not reproduce, record that with the test and stop
- [ ] Step 3: Apply the fix
- [ ] Step 4: Verify the engine, card and adapter suites and check-types are green on fivem
