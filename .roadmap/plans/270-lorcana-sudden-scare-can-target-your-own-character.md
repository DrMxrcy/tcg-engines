---
id: 270
title: Lorcana: Sudden Scare can target your own character
type: bug
version: 0.8.4
status: done
created: 2026-12-24
---

# 🐛 Plan 270: Lorcana: Sudden Scare can target your own character
> Type: bug · Target: v0.8.4

## 🔍 Symptom & Reproduction
- **Observed:** Found by the 2026-12-24 bug hunt (card text against data), reproduced on fivem at ink/app 890e74980. Read the card text and the rule again before fixing. 010-164 says "chosen opposing character"; 164-sudden-scare.ts:39 uses CHOSEN_CHARACTER.
- **Expected:** Sudden Scare chooses an opposing character.
- **Repro steps:** Play it on your own character.

## 🩺 Root Cause
- **Culprit:** 010-164 and 010-219 used CHOSEN_CHARACTER.
- **Why:** Wrong target in the card data.

## ✅ Acceptance
- **Passes when:** Sudden Scare chooses an opposing character.
  > accepted: 2026-12-24 lorcana-cards/src/cards/card-text-accuracy.test.ts on the data before the fix: 33 of 35 fail, the 2 that pass are guards; on the fix 35 pass
- **Passes when:** Own character refused, opposing character accepted.
  > accepted: 2026-12-24 fivem ~/bld84 at ink/app 147b47e98: types clean, engine 1916 pass 0 fail, cards 12187 pass 0 fail, server adapter 54 pass 0 fail, format and lint clean
- **Fails if:** a card without this wording changes behaviour, or any suite test fails

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: lorcana-cards/src/cards/card-text-accuracy.test.ts on the data before the fix: 33 of 35 fail, the 2 that pass are guards; on the fix 35 pass (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: ink/app 4719c5888. 010-164 and 010-219 used CHOSEN_CHARACTER. (2026-12-24)
- [x] Step 3: Verify suite is green
  > evidence: fivem ~/bld84 at ink/app 147b47e98: types clean, engine 1916 pass 0 fail, cards 12187 pass 0 fail, server adapter 54 pass 0 fail, format and lint clean (2026-12-24)
