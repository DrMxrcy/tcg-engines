---
id: 275
title: Lorcana: Belle's Favorite Book can banish itself as its own cost
type: bug
version: 0.8.4
status: done
created: 2026-12-24
---

# 🐛 Plan 275: Lorcana: Belle's Favorite Book can banish itself as its own cost
> Type: bug · Target: v0.8.4

## 🔍 Symptom & Reproduction
- **Observed:** Found by the 2026-12-24 bug hunt (card text against data), reproduced on fivem at ink/app 890e74980. Read the card text and the rule again before fixing. 008-179 says "one of your other items"; 179 lacks banishItemTarget: "another", which activate-ability.ts:383 supports.
- **Expected:** Belle's Favorite Book banishes another item.
- **Repro steps:** Activate it as your only item.

## 🩺 Root Cause
- **Culprit:** 008-179 lacked `banishItemTarget: "another"`.
- **Why:** Missing card data.

## ✅ Acceptance
- **Passes when:** Belle's Favorite Book banishes another item.
  > accepted: 2026-12-24 lorcana-cards/src/cards/card-text-accuracy.test.ts on the data before the fix: 33 of 35 fail, the 2 that pass are guards; on the fix 35 pass
- **Passes when:** Refused alone and refused on itself, accepted with another item.
  > accepted: 2026-12-24 fivem ~/bld84 at ink/app 147b47e98: types clean, engine 1916 pass 0 fail, cards 12187 pass 0 fail, server adapter 54 pass 0 fail, format and lint clean
- **Fails if:** a card without this wording changes behaviour, or any suite test fails

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: lorcana-cards/src/cards/card-text-accuracy.test.ts on the data before the fix: 33 of 35 fail, the 2 that pass are guards; on the fix 35 pass (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: ink/app 4719c5888. 008-179 lacked `banishItemTarget: "another"`. (2026-12-24)
- [x] Step 3: Verify suite is green
  > evidence: fivem ~/bld84 at ink/app 147b47e98: types clean, engine 1916 pass 0 fail, cards 12187 pass 0 fail, server adapter 54 pass 0 fail, format and lint clean (2026-12-24)
