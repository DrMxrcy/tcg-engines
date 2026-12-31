---
id: 393
title: Lorcana: Vaiana (P2-026) does not count as Moana
type: bug
version: 0.8.11
status: done
created: 2026-12-25
---

# 🐛 Plan 393: Lorcana: Vaiana (P2-026) does not count as Moana
> Type: bug · Target: v0.8.11

## 🔍 Symptom & Reproduction
- **Observed:** Moana - Kakamora Leader cannot shift onto Vaiana (INVALID_SHIFT_TARGET), and same-name effects treat the two as different. The lead moderator says they are the same character and Moana may shift onto Vaiana (https://discord.com/channels/1144046303437930636/1144375711898025984/1375114710633939026, 2025-05-22), and the Ravensburger card data gives both one deck-building id. This replaces the reading in item 224. Confirmed with a probe on ink/app aedd75d77 (v0.8.10).
- **Expected:** Vaiana - Adventurer of Land and Sea (P2-026) counts as Moana, by name and in a deck.
- **Repro steps:** Shift a Moana onto Vaiana, or put 4 Vaiana and 4 of the matching Moana in a deck.

## 🩺 Root Cause
- **Culprit:** `normalizeCardName` in `card-utils.ts` and `validate-deck.ts`.
- **Why:** The European name was compared as a different name.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-31 Vaiana and promo-equivalence tests: 187 pass / 0 fail; card-utils tests: 7 pass.
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-31 All 3 Vaiana tests fail on v0.8.10 and pass on the fix.
- **Fails if:** a card with another name counts as Moana.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: New file p2-026-vaiana promo test: 3 tests fail on v0.8.10. (2026-12-31)
- [x] Step 2: Apply the fix
  > evidence: 2490d000d. Self-reviewed (spec and quality passes). (2026-12-31)
- [x] Step 3: Verify suite is green
  > evidence: Full suites on 41113fcc4: engine 2132 pass / 0 fail, cards 12462 / 0, server-adapter 60 / 0, interaction 61 / 0, types 79 / 0. Random real-card games (20 x 30, from 50000): 19 of 20 runs clean; the one stuck game (50039, Dig a Little Deeper) also gets stuck on v0.8.10 and is filed and fixed as plan 407. (2026-12-31)
