---
id: 313
title: Lorcana: the deck-aware bot can play a card before a quest that wins the game
type: bug
version: 0.8.5
status: done
created: 2026-12-24
bugsFound: 347
---

# 🐛 Plan 313: Lorcana: the deck-aware bot can play a card before a quest that wins the game
> Type: bug · Target: v0.8.5

## 🔍 Symptom & Reproduction
- **Observed:** Adversarial review of 2026-12-24, finding 20 ([triage](../notes/2026-12-24-adversarial-review-890e74980-triage.md)). Read in the code at ink/app 35bdfceb1, not reproduced yet; paths under lorcana-engine/src unless noted. deck-aware-strategy.ts:1398 sorts by move type first and has no check for a winning quest; the other strategy has one (strategy/composer.ts:230).
- **Expected:** A quest that reaches the lore goal comes first.
- **Repro steps:** A board with lethal lore and a playable card.

## 🩺 Root Cause
- **Culprit:** automation/deck-aware-strategy.ts:1398-1412.
- **Why:** The deck-aware strategies sorted by the type of move first and had no check for a quest that wins.

## ✅ Acceptance
- **Passes when:** every deck-aware strategy quests for the win, also with a custom lore goal
  > accepted: 2026-12-24 bun test of the item's test files on fivem: 3 fail on the v0.8.4 code (24716f4c5), 45 pass and 0 fail at ink/app e78bcd69e
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 bun test of the item's test files on fivem: 3 fail on the v0.8.4 code (24716f4c5), 45 pass and 0 fail at ink/app e78bcd69e
- **Fails if:** the order changes when no win is available

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test; if the bug does not reproduce, record that with the test and stop
  > evidence: bun test of the item's test files on fivem: 3 fail on the v0.8.4 code (24716f4c5), 45 pass and 0 fail at ink/app e78bcd69e (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: bun test of the item's test files on fivem: 3 fail on the v0.8.4 code (24716f4c5), 45 pass and 0 fail at ink/app e78bcd69e (2026-12-24)
- [x] Step 3: Verify the engine, card and adapter suites and check-types are green on fivem
  > evidence: fivem at ink/app e78bcd69e: engine 2027 pass, cards 12287, server adapter 58, interaction 61, types 78, simulator 1620, 0 fail; check-types clean. Self-reviewed for spec and quality; the high-risk plans also had one independent review by a different model. (2026-12-24)
