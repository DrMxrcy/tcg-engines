---
id: 298
title: Lorcana: a looked-at or revealed card can still be located after it moves or the deck is shuffled
type: bug
version: 0.8.5
status: done
created: 2026-12-24
---

# 🐛 Plan 298: Lorcana: a looked-at or revealed card can still be located after it moves or the deck is shuffled
> Type: bug · Target: v0.8.5

## 🔍 Symptom & Reproduction
- **Observed:** Adversarial review of 2026-12-24, finding 10 ([triage](../notes/2026-12-24-adversarial-review-890e74980-triage.md)). Read in the code at ink/app 35bdfceb1, not reproduced yet; paths under lorcana-engine/src unless noted. Plan 287 fixed the look at an inkwell. Left: zone-operations.ts:590 ties only reveals to everyone to their zone, :703-727 lookAt and lookAtTop give no end, and a shuffle ends no reveal. The view then includes the position of the card.
- **Expected:** Once a card moves to a hidden zone or its deck is shuffled, nobody can tell where it is.
- **Repro steps:** Look at a hand, then have its owner ink that card; reveal a top card, then shuffle; compare the other player's view.

## 🩺 Root Cause
- **Culprit:** zone-operations.ts reveal, lookAt, lookAtTop, shuffle; view-filter.ts addVisibleReveals.
- **Why:** Only a reveal to everyone was tied to its zone; a private look had no end, and a shuffle ended none of them.

## ✅ Acceptance
- **Passes when:** the view holds no position for the card in all three cases
  > accepted: 2026-12-24 bun test of the item's test files on fivem: 11 fail on the v0.8.4 code (24716f4c5), 59 pass and 0 fail at ink/app e78bcd69e
- **Passes when:** a private look ends as a reveal does
  > accepted: 2026-12-24 bun test of the item's test files on fivem: 11 fail on the v0.8.4 code (24716f4c5), 59 pass and 0 fail at ink/app e78bcd69e
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 bun test of the item's test files on fivem: 11 fail on the v0.8.4 code (24716f4c5), 59 pass and 0 fail at ink/app e78bcd69e
- **Fails if:** a player loses sight of a card while they still have to choose it

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test; if the bug does not reproduce, record that with the test and stop
  > evidence: bun test of the item's test files on fivem: 11 fail on the v0.8.4 code (24716f4c5), 59 pass and 0 fail at ink/app e78bcd69e (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: bun test of the item's test files on fivem: 11 fail on the v0.8.4 code (24716f4c5), 59 pass and 0 fail at ink/app e78bcd69e (2026-12-24)
- [x] Step 3: Verify the engine, card and adapter suites and check-types are green on fivem
  > evidence: fivem at ink/app e78bcd69e: engine 2027 pass, cards 12287, server adapter 58, interaction 61, types 78, simulator 1620, 0 fail; check-types clean. Self-reviewed for spec and quality; the high-risk plans also had one independent review by a different model. (2026-12-24)
