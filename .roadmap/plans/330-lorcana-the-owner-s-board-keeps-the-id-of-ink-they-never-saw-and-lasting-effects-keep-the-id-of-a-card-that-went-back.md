---
id: 330
title: Lorcana: the owner's board keeps the id of ink they never saw, and lasting effects keep the id of a card that went back to a hidden hand
type: bug
version: 0.8.5
status: done
created: 2026-12-24
foundIn: 285
bugsFound: 349, 352
---

# 🐛 Plan 330: Lorcana: the owner's board keeps the id of ink they never saw, and lasting effects keep the id of a card that went back to a hidden hand
> Type: bug · Target: v1.0.0

## 🔍 Symptom & Reproduction
- **Observed:** Found by the v0.8.4 release review. A card put facedown from the deck into the inkwell keeps its id for its owner (project-board.ts inkwell keepsId; plan 285 ruled that the owner keeps their own ink ids, blind ink was not considered). board.activeEffects is redacted for nobody; the second case is not traced to a card yet. The second release review traced it: Kuzco - Temporary Whale with Training Staff (hand) and Chernabog - Unnatural Force (deck). The same source id also shows in the filtered view, at `cardMeta.*.temporaryRestrictionPayloads.*.sourceId`, `cardMeta.*.temporaryKeywordPayloads.*.sourceId` and `bagEffects[].sourceId`.
- **Expected:** the owner does not learn which card went facedown into their inkwell unseen, until it is revealed or the game ends. Cards they put there from their hand stay known to them.
- **Repro steps:** use an effect that puts the top card of the deck into the inkwell facedown (Mickey Mouse - Detective), then read the owner's view.

## 🩺 Root Cause
- **Culprit:** `keepsId` in `project-board.ts` kept the id of every card in the owner's own inkwell; bag, pending and continuous effects also carried ids of hidden cards.
- **Why:** the engine did not record whether the owner had seen the card. It now stores `unseenInk` on such cards and clears it when they are looked at.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-24 bun test of the item's test files on fivem: 8 fail on the v0.8.4 code (24716f4c5), 81 pass and 0 fail at ink/app e78bcd69e
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 bun test of the item's test files on fivem: 8 fail on the v0.8.4 code (24716f4c5), 81 pass and 0 fail at ink/app e78bcd69e
- **Fails if:** a player can no longer pick a card they must choose, or loses sight of ink they put down from hand

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: bun test of the item's test files on fivem: 8 fail on the v0.8.4 code (24716f4c5), 81 pass and 0 fail at ink/app e78bcd69e (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: bun test of the item's test files on fivem: 8 fail on the v0.8.4 code (24716f4c5), 81 pass and 0 fail at ink/app e78bcd69e (2026-12-24)
- [x] Step 3: Verify suite is green
  > evidence: fivem at ink/app e78bcd69e: engine 2027 pass, cards 12287, server adapter 58, interaction 61, types 78, simulator 1620, 0 fail; check-types clean. Self-reviewed for spec and quality; the high-risk plans also had one independent review by a different model. (2026-12-24)

## ⚖️ Rulings

- **Ruling (2026-12-24, agent):** A card that went facedown into an inkwell unseen is not named to its owner either, until the game ends. Ink a player put down from hand stays known to them. This narrows the ruling of plan 285.
- **Ruling (2026-12-25, owner):** The owner approves the rulings above (2026-12-25). They are choices of the engine, not card rules, so there is no official answer to compare them with.
