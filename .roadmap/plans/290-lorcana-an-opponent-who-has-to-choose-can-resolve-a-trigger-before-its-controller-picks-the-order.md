---
id: 290
title: Lorcana: an opponent who has to choose can resolve a trigger before its controller picks the order
type: bug
version: 0.8.5
status: done
created: 2026-12-24
bugsFound: 345
---

# 🐛 Plan 290: Lorcana: an opponent who has to choose can resolve a trigger before its controller picks the order
> Type: bug · Target: v0.8.5

## 🔍 Symptom & Reproduction
- **Observed:** Adversarial review of 2026-12-24, finding 6 ([triage](../notes/2026-12-24-adversarial-review-890e74980-triage.md)). Read in the code at ink/app 35bdfceb1, not reproduced yet; paths under lorcana-engine/src unless noted. resolve-bag.ts:717-722 skips the resolver check for a player who must choose for an item, and :1329 then stores that item's controller as the last resolver.
- **Expected:** The active resolver picks the order of their own triggers; in a 3 or 4 player game nobody else moves the turn to resolve (CR 8.7).
- **Repro steps:** Two players: player one has two triggers, one making player two discard; player two answers theirs first. Then the 3-player case with items of two controllers.

## 🩺 Root Cause
- **Culprit:** resolve-bag.ts isDirectBagChooser, and getNextBagResolver in triggered-abilities/index.ts:2621.
- **Why:** A player who has to choose for an item skipped the check of who resolves next, and the controller of that item was then stored as the last resolver.

## ✅ Acceptance
- **Passes when:** a chooser cannot act before the controller selected that item
  > accepted: 2026-12-24 bun test of the item's test files on fivem: 3 fail on the v0.8.4 code (24716f4c5), 3 pass and 0 fail at ink/app e78bcd69e
- **Passes when:** the last resolver does not change out of order with three players
  > accepted: 2026-12-24 bun test of the item's test files on fivem: 3 fail on the v0.8.4 code (24716f4c5), 3 pass and 0 fail at ink/app e78bcd69e
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 bun test of the item's test files on fivem: 3 fail on the v0.8.4 code (24716f4c5), 3 pass and 0 fail at ink/app e78bcd69e
- **Fails if:** a trigger whose opponent must choose can no longer be resolved, or a game stalls

## 🛠️ Checklist
- [x] Step 1: Settle the CR 8.7 order and how a controller hands an item to its chooser. The review's fix (only the last item) may block a legal choice
  > evidence: Ruling recorded: CR 7.7.4 (2026-12-24)
- [x] Step 2: Write a reproduction test; if the bug does not reproduce, record that with the test and stop
  > evidence: bun test of the item's test files on fivem: 3 fail on the v0.8.4 code (24716f4c5), 3 pass and 0 fail at ink/app e78bcd69e (2026-12-24)
- [x] Step 3: Apply the fix
  > evidence: bun test of the item's test files on fivem: 3 fail on the v0.8.4 code (24716f4c5), 3 pass and 0 fail at ink/app e78bcd69e (2026-12-24)
- [x] Step 4: Verify the engine, card and adapter suites and check-types are green on fivem
  > evidence: fivem at ink/app e78bcd69e: engine 2027 pass, cards 12287, server adapter 58, interaction 61, types 78, simulator 1620, 0 fail; check-types clean. Self-reviewed for spec and quality; the high-risk plans also had one independent review by a different model. (2026-12-24)

## ⚖️ Rulings

- **Ruling (2026-12-24, agent):** The resolving player picks the order of their triggers. A player who has to choose for one of them answers only after that, or directly when it is the last one (CR 7.7.4). The plan's CR 8.7 should read 7.7.4.
