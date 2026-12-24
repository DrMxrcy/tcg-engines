---
id: 273
title: Lorcana: declining uses up "once during your turn" (Goofy - Set for Adventure, The Bitterwood, Zootopia Police Headquarters, Lenny)
type: bug
version: 0.8.4
status: done
created: 2026-12-24
---

# 🐛 Plan 273: Lorcana: declining uses up "once during your turn" (Goofy - Set for Adventure, The Bitterwood, Zootopia Police Headquarters, Lenny)
> Type: bug · Target: v0.8.4

## 🔍 Symptom & Reproduction
- **Observed:** Found by the 2026-12-24 bug hunt (card text against data), reproduced on fivem at ink/app 890e74980. Read the card text and the rule again before fixing. CR 6.1.13.2. 009-074, 010-135, 010-203, 012-079 use first-time-each-turn, and triggered-abilities/index.ts:1299 counts occurrences, not full resolutions.
- **Expected:** A declined "once during your turn" ability can still be used later that turn (CR 6.1.13.2).
- **Repro steps:** Decline Lenny - Toy Binoculars on the first action, play another action: no prompt.

## 🩺 Root Cause
- **Culprit:** Seven files (Goofy 009-074, 009-211, p3-039; 010-135; 010-203; Lenny 012-079, p3-049) used "first-time-each-turn".
- **Why:** "First time" counts events; "once" counts full resolutions.

## ✅ Acceptance
- **Passes when:** A declined "once during your turn" ability can still be used later that turn (CR 6.1.13.2).
  > accepted: 2026-12-24 lorcana-cards/src/cards/card-text-accuracy.test.ts on the data before the fix: 33 of 35 fail, the 2 that pass are guards; on the fix 35 pass
- **Passes when:** Three tests: decline, use, then no third offer.
  > accepted: 2026-12-24 fivem ~/bld84 at ink/app 147b47e98: types clean, engine 1916 pass 0 fail, cards 12187 pass 0 fail, server adapter 54 pass 0 fail, format and lint clean
- **Fails if:** a card without this wording changes behaviour, or any suite test fails

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: lorcana-cards/src/cards/card-text-accuracy.test.ts on the data before the fix: 33 of 35 fail, the 2 that pass are guards; on the fix 35 pass (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: ink/app 4719c5888. Seven files (Goofy 009-074, 009-211, p3-039; 010-135; 010-203; Lenny 012-079, p3-049) used "first-time-each-turn". (2026-12-24)
- [x] Step 3: Verify suite is green
  > evidence: fivem ~/bld84 at ink/app 147b47e98: types clean, engine 1916 pass 0 fail, cards 12187 pass 0 fail, server adapter 54 pass 0 fail, format and lint clean (2026-12-24)
