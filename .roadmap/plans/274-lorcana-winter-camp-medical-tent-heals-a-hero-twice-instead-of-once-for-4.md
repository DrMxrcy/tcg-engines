---
id: 274
title: Lorcana: Winter Camp - Medical Tent heals a Hero twice instead of once for 4
type: bug
version: 0.8.4
status: done
created: 2026-12-24
---

# 🐛 Plan 274: Lorcana: Winter Camp - Medical Tent heals a Hero twice instead of once for 4
> Type: bug · Target: v0.8.4

## 🔍 Symptom & Reproduction
- **Observed:** Found by the 2026-12-24 bug hunt (card text against data), reproduced on fivem at ink/app 890e74980. Read the card text and the rule again before fixing. 004-170. Two removals of 2, so Grand Pabbie gives 4 lore; "instead" means one removal (CR 6.5).
- **Expected:** Winter Camp - Medical Tent removes up to 4 damage from a Hero in one removal.
- **Repro steps:** Quest with a damaged Hero there while Grand Pabbie is in play: lore twice.

## 🩺 Root Cause
- **Culprit:** 004-170 removed 2 and then 2 more.
- **Why:** "Instead" replaces the amount (CR 6.5); it is not a second removal.

## ✅ Acceptance
- **Passes when:** Winter Camp - Medical Tent removes up to 4 damage from a Hero in one removal.
  > accepted: 2026-12-24 lorcana-cards/src/cards/card-text-accuracy.test.ts on the data before the fix: 33 of 35 fail, the 2 that pass are guards; on the fix 35 pass
- **Passes when:** Hero 4 and other character 2, one Grand Pabbie trigger each.
  > accepted: 2026-12-24 fivem ~/bld84 at ink/app 147b47e98: types clean, engine 1916 pass 0 fail, cards 12187 pass 0 fail, server adapter 54 pass 0 fail, format and lint clean
- **Fails if:** a card without this wording changes behaviour, or any suite test fails

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: lorcana-cards/src/cards/card-text-accuracy.test.ts on the data before the fix: 33 of 35 fail, the 2 that pass are guards; on the fix 35 pass (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: ink/app 4719c5888. 004-170 removed 2 and then 2 more. (2026-12-24)
- [x] Step 3: Verify suite is green
  > evidence: fivem ~/bld84 at ink/app 147b47e98: types clean, engine 1916 pass 0 fail, cards 12187 pass 0 fail, server adapter 54 pass 0 fail, format and lint clean (2026-12-24)
