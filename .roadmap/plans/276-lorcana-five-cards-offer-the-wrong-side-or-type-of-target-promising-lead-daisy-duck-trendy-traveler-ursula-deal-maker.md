---
id: 276
title: Lorcana: five cards offer the wrong side or type of target (Promising Lead, Daisy Duck - Trendy Traveler, Ursula - Deal Maker, Tanana, Pluto - Rescue Dog)
type: bug
version: 0.8.4
status: done
created: 2026-12-24
bugsFound: 333
---

# 🐛 Plan 276: Lorcana: five cards offer the wrong side or type of target (Promising Lead, Daisy Duck - Trendy Traveler, Ursula - Deal Maker, Tanana, Pluto - Rescue Dog)
> Type: bug · Target: v0.8.4

## 🔍 Symptom & Reproduction
- **Observed:** Found by the 2026-12-24 bug hunt (card text against data), reproduced on fivem at ink/app 890e74980. Read the card text and the rule again before fixing. 010-162, 012-115 and 012-161 refuse an opposing character though the text says "chosen character"; 005-156 refuses a location; 009-016 and 004-020 can heal an opposing character though the text says "of yours".
- **Expected:** Targets follow the printed text: "chosen character" is any side, "of yours" is yours, "or location" includes locations.
- **Repro steps:** Choose an opposing character for Promising Lead, Daisy Duck or Ursula; heal a location with Tanana; heal an opposing character with Pluto.

## 🩺 Root Cause
- **Culprit:** 010-162, 012-115, 012-216, 012-161, 005-156, 004-020, 009-016.
- **Why:** Wrong owner or card type in the card data.

## ✅ Acceptance
- **Passes when:** Targets follow the printed text: "chosen character" is any side, "of yours" is yours, "or location" includes locations.
  > accepted: 2026-12-24 lorcana-cards/src/cards/card-text-accuracy.test.ts on the data before the fix: 33 of 35 fail, the 2 that pass are guards; on the fix 35 pass
- **Passes when:** Five tests. Ursula's QUITE THE BARGAIN also became mandatory, as printed.
  > accepted: 2026-12-24 fivem ~/bld84 at ink/app 147b47e98: types clean, engine 1916 pass 0 fail, cards 12187 pass 0 fail, server adapter 54 pass 0 fail, format and lint clean
- **Fails if:** a card without this wording changes behaviour, or any suite test fails

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: lorcana-cards/src/cards/card-text-accuracy.test.ts on the data before the fix: 33 of 35 fail, the 2 that pass are guards; on the fix 35 pass (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: ink/app 4719c5888. 010-162, 012-115, 012-216, 012-161, 005-156, 004-020, 009-016. (2026-12-24)
- [x] Step 3: Verify suite is green
  > evidence: fivem ~/bld84 at ink/app 147b47e98: types clean, engine 1916 pass 0 fail, cards 12187 pass 0 fail, server adapter 54 pass 0 fail, format and lint clean (2026-12-24)
