---
id: 269
title: Lorcana: Belle - Mechanic Extraordinaire gets her Shift discount on a normal play
type: bug
version: 0.8.4
status: done
created: 2026-12-24
---

# 🐛 Plan 269: Lorcana: Belle - Mechanic Extraordinaire gets her Shift discount on a normal play
> Type: bug · Target: v0.8.4

## 🔍 Symptom & Reproduction
- **Observed:** Found by the 2026-12-24 bug hunt (card text against data), reproduced on fivem at ink/app 890e74980. Read the card text and the rule again before fixing. 007-126. With 2 items in discard and 7 ink she is played for 9 without Shift. The text says "using her Shift ability". Cause: 126-belle-mechanic-extraordinaire.ts:60-70 is a plain cost reduction.
- **Expected:** SALVAGE lowers only the Shift cost of Belle - Mechanic Extraordinaire.
- **Repro steps:** Play her from hand for her normal cost with items in the discard.

## 🩺 Root Cause
- **Culprit:** `getSelfStaticCostReductionAmount` in static-ability-utils.ts ignored `playMethod`; the card data (007-126, 007-217) did not set it.
- **Why:** The method was checked for other cards' reductions but not for a card reducing its own cost.

## ✅ Acceptance
- **Passes when:** SALVAGE lowers only the Shift cost of Belle - Mechanic Extraordinaire.
  > accepted: 2026-12-24 lorcana-cards/src/cards/card-text-accuracy.test.ts on the data before the fix: 33 of 35 fail, the 2 that pass are guards; on the fix 35 pass
- **Passes when:** Belle can no longer be played for one ink less than her printed cost.
  > accepted: 2026-12-24 fivem ~/bld84 at ink/app 147b47e98: types clean, engine 1916 pass 0 fail, cards 12187 pass 0 fail, server adapter 54 pass 0 fail, format and lint clean
- **Fails if:** a card without this wording changes behaviour, or any suite test fails

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: lorcana-cards/src/cards/card-text-accuracy.test.ts on the data before the fix: 33 of 35 fail, the 2 that pass are guards; on the fix 35 pass (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: ink/app a87a99be1 and 4719c5888. `getSelfStaticCostReductionAmount` in static-ability-utils.ts ignored `playMethod`; the card data (007-126, 007-217) did not set it. (2026-12-24)
- [x] Step 3: Verify suite is green
  > evidence: fivem ~/bld84 at ink/app 147b47e98: types clean, engine 1916 pass 0 fail, cards 12187 pass 0 fail, server adapter 54 pass 0 fail, format and lint clean (2026-12-24)
