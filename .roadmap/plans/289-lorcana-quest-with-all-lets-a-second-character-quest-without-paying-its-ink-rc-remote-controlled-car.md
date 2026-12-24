---
id: 289
title: Lorcana: "quest with all" lets a second character quest without paying its ink (RC - Remote-Controlled Car)
type: bug
version: 0.8.5
status: done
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
- **Why:** The characters were listed once and all quested without a new check, so one ready ink paid for several cars, and quests went on after a trigger was waiting in the bag.

## ✅ Acceptance
- **Passes when:** one ready ink pays for one RC car only
  > accepted: 2026-12-24 bun test of the item's test files on fivem: 2 fail on the v0.8.4 code (24716f4c5), 12 pass and 0 fail at ink/app e78bcd69e
- **Passes when:** the recorded ruling on triggers between quests has a test
  > accepted: 2026-12-24 bun test of the item's test files on fivem: 2 fail on the v0.8.4 code (24716f4c5), 12 pass and 0 fail at ink/app e78bcd69e
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 bun test of the item's test files on fivem: 2 fail on the v0.8.4 code (24716f4c5), 12 pass and 0 fail at ink/app e78bcd69e
- **Fails if:** quest with all stops working on a board with no costs or triggers

## 🛠️ Checklist
- [x] Step 1: Settle from the Comprehensive Rules what quest with all does when the first quest puts a trigger in the bag, and record the ruling
  > evidence: Ruling recorded: CR 1.7.2 and 4.5.3 (2026-12-24)
- [x] Step 2: Write a reproduction test; if the bug does not reproduce, record that with the test and stop
  > evidence: bun test of the item's test files on fivem: 2 fail on the v0.8.4 code (24716f4c5), 12 pass and 0 fail at ink/app e78bcd69e (2026-12-24)
- [x] Step 3: Apply the fix
  > evidence: bun test of the item's test files on fivem: 2 fail on the v0.8.4 code (24716f4c5), 12 pass and 0 fail at ink/app e78bcd69e (2026-12-24)
- [x] Step 4: Verify the engine, card and adapter suites and check-types are green on fivem
  > evidence: fivem at ink/app e78bcd69e: engine 2027 pass, cards 12287, server adapter 58, interaction 61, types 78, simulator 1620, 0 fail; check-types clean. Self-reviewed for spec and quality; the high-risk plans also had one independent review by a different model. (2026-12-24)

## ⚖️ Rulings

- **Ruling (2026-12-24, agent):** Quest with all checks every character when its turn comes, and stops when a trigger waits in the bag: the trigger resolves before the next quest starts (CR 1.7.2, 4.5.3).
