---
id: 397
title: Lorcana: a deck with one copy of The Glass Slipper passes validation
type: bug
version: 0.8.11
status: done
created: 2026-12-25
---

# 🐛 Plan 397: Lorcana: a deck with one copy of The Glass Slipper passes validation
> Type: bug · Target: v0.8.11

## 🔍 Symptom & Reproduction
- **Observed:** Deck validation only knows a maximum of 2 for The Glass Slipper. RAV_Kyle ruled (https://discord.com/channels/1144046303437930636/1541090979040329910, August 2026) that a deck that plays it must have exactly 2 copies, in Core, Infinity, Limited and Coconut. One copy is only fine in Pack Rush. Found by reading validate-deck.ts (resolveMaxCopies has no minimum), not by a probe.
- **Expected:** A deck has exactly 2 copies of The Glass Slipper, or none.
- **Repro steps:** Validate a deck with 1 copy.

## 🩺 Root Cause
- **Culprit:** `validate-deck.ts` checked only the upper limit.
- **Why:** "You can only have 2 copies" was read as a maximum. A card limit below 4 is now an exact number.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-31 lorcana-types deck tests: 73 pass / 0 fail.
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-31 2 tests fail on v0.8.10 and pass on the fix.
- **Fails if:** a deck with 0 or 2 copies is refused, or cards without such a limit get a minimum.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: Deck tests on v0.8.10: 2 fail / 71 pass. (2026-12-31)
- [x] Step 2: Apply the fix
  > evidence: 038298507. Self-reviewed (spec and quality passes). Applies to Coconut decks too. (2026-12-31)
- [x] Step 3: Verify suite is green
  > evidence: Full suites on 41113fcc4: engine 2132 pass / 0 fail, cards 12462 / 0, server-adapter 60 / 0, interaction 61 / 0, types 79 / 0. (2026-12-31)
