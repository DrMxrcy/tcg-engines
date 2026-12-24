---
id: 278
title: Lorcana: three smaller card-text mismatches (Zipper, Louis, Sugar Rush Speedway - Starting Line)
type: bug
version: 0.8.4
status: done
created: 2026-12-24
---

# 🐛 Plan 278: Lorcana: three smaller card-text mismatches (Zipper, Louis, Sugar Rush Speedway - Starting Line)
> Type: bug · Target: v0.8.4

## 🔍 Symptom & Reproduction
- **Observed:** Found by the 2026-12-24 bug hunt (card text against data) at ink/app 890e74980. Read the card text and the rule again before fixing. Read only, not run: 006-141 and 008-095 let you decline a mandatory effect; 005-135 limits "chosen character here" to your own characters.
- **Expected:** Effects without "may" cannot be declined.
- **Repro steps:** Decline Louis - Endearing Alligator or Zipper - Astute Decoy.

## 🩺 Root Cause
- **Culprit:** 008-095 and 006-141 were wrapped in an optional.
- **Why:** Wrong card data. Sugar Rush Speedway's "character here" needed no change: only your own characters can be at your location (CR 4.7.1).

## ✅ Acceptance
- **Passes when:** Effects without "may" cannot be declined.
  > accepted: 2026-12-24 lorcana-cards/src/cards/card-text-accuracy.test.ts on the data before the fix: 33 of 35 fail, the 2 that pass are guards; on the fix 35 pass
- **Passes when:** Two tests: the prompt stays open after a decline.
  > accepted: 2026-12-24 fivem ~/bld84 at ink/app 147b47e98: types clean, engine 1916 pass 0 fail, cards 12187 pass 0 fail, server adapter 54 pass 0 fail, format and lint clean
- **Fails if:** a card without this wording changes behaviour, or any suite test fails

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: lorcana-cards/src/cards/card-text-accuracy.test.ts on the data before the fix: 33 of 35 fail, the 2 that pass are guards; on the fix 35 pass (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: ink/app 4719c5888. 008-095 and 006-141 were wrapped in an optional. (2026-12-24)
- [x] Step 3: Verify suite is green
  > evidence: fivem ~/bld84 at ink/app 147b47e98: types clean, engine 1916 pass 0 fail, cards 12187 pass 0 fail, server adapter 54 pass 0 fail, format and lint clean (2026-12-24)
