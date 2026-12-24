---
id: 271
title: Lorcana: the second half of "do A to do B" happens when A cannot be done (Hades - Ruthless Tyrant and three more)
type: bug
version: 0.8.4
status: done
created: 2026-12-24
bugsFound: 327
---

# 🐛 Plan 271: Lorcana: the second half of "do A to do B" happens when A cannot be done (Hades - Ruthless Tyrant and three more)
> Type: bug · Target: v0.8.4

## 🔍 Symptom & Reproduction
- **Observed:** Found by the 2026-12-24 bug hunt (card text against data), reproduced on fivem at ink/app 890e74980. Read the card text and the rule again before fixing. CR 6.1.5.1. Hades 008-048 draws 2 with no other character to damage. Madame Medusa 008-047 returns a character with no damage paid (prompt path, not the one fixed in plan 249). Goofy - Set for Adventure 009-074 draws with nobody to move. Tinker Bell - Insistent Fairy 008-136: a second copy gains 2 lore from a character that is already exerted (exert-effect.ts:28).
- **Expected:** "Do A to do B" gives B only when A was done (CR 6.1.5.1). Damage reduced to 0 by Resist still counts as paid (Teeth and Ambitions FAQ 2).
- **Repro steps:** Play Hades - Ruthless Tyrant with no other character and accept: two cards for nothing.

## 🩺 Root Cause
- **Culprit:** Card data without an if-you-do step: Hades, Madame Medusa, Goofy (3 printings), Tinker Bell; and, found by a sweep of the same pattern, Wreck-It Ralph - Ham Hands (2), Genie - Supportive Friend (2), Chernabog's Followers, Safety Rope, The Robot Queen, Sleepy Hollow - The Bridge, Sugar Rush Speedway - Starting Line. Engine: move-to-location did not report whether anything moved, and shuffle-into-deck shuffled "this card" from the discard after it had left play (CR 7.1.6).
- **Why:** A plain sequence runs its second step whatever happened to the first.

## ✅ Acceptance
- **Passes when:** "Do A to do B" gives B only when A was done (CR 6.1.5.1). Damage reduced to 0 by Resist still counts as paid (Teeth and Ambitions FAQ 2).
  > accepted: 2026-12-24 lorcana-cards/src/cards/card-text-accuracy.test.ts on the data before the fix: 33 of 35 fail, the 2 that pass are guards; on the fix 35 pass
- **Passes when:** Eleven tests, with guards that a paid cost still gives the effect.
  > accepted: 2026-12-24 fivem ~/bld84 at ink/app 147b47e98: types clean, engine 1916 pass 0 fail, cards 12187 pass 0 fail, server adapter 54 pass 0 fail, format and lint clean
- **Fails if:** a card without this wording changes behaviour, or any suite test fails

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: lorcana-cards/src/cards/card-text-accuracy.test.ts on the data before the fix: 33 of 35 fail, the 2 that pass are guards; on the fix 35 pass (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: ink/app a87a99be1 and 4719c5888. Card data without an if-you-do step: Hades, Madame Medusa, Goofy (3 printings), Tinker Bell; and, found by a sweep of the same pattern, Wreck-It Ralph - Ham Hands (2), Genie - Supportive Friend (2), Chernabog's Followers, Safety Rope, The Robot Queen, Sleepy Hollow - The Bridge, Sugar Rush Speedway - Starting Line. Engine: move-to-location did not report whether anything moved, and shuffle-into-deck shuffled "this card" from the discard after it had left play (CR 7.1.6). (2026-12-24)
- [x] Step 3: Verify suite is green
  > evidence: fivem ~/bld84 at ink/app 147b47e98: types clean, engine 1916 pass 0 fail, cards 12187 pass 0 fail, server adapter 54 pass 0 fail, format and lint clean (2026-12-24)
