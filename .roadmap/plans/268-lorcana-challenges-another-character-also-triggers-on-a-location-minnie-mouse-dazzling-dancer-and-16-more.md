---
id: 268
title: Lorcana: "challenges another character" also triggers on a location (Minnie Mouse - Dazzling Dancer and 16 more)
type: bug
version: 0.8.4
status: done
created: 2026-12-24
---

# 🐛 Plan 268: Lorcana: "challenges another character" also triggers on a location (Minnie Mouse - Dazzling Dancer and 16 more)
> Type: bug · Target: v0.8.4

## 🔍 Symptom & Reproduction
- **Observed:** Found by the 2026-12-24 bug hunt (card text against data), reproduced on fivem at ink/app 890e74980. Read the card text and the rule again before fixing. Cards: 005-126, 010-119, 012-132, 013-130, 013-120, 005-122, 007-123, 013-129, 004-121, 004-135, 004-131, 007-139, 007-141, 004-92, 007-26, 007-94, 007-134. A location is not a character (CR 4.6.1, 4.6.8). Cause: the triggers have neither a defender nor defender-is-character; triggered-abilities/index.ts:1326-1338 checks for a character only when defender is present. Goofy - Super Goof has it and is right.
- **Expected:** "Whenever ... challenges another character" does not trigger when a location is challenged (CR 4.6.8: a location is not a character).
- **Repro steps:** Challenge a location with Minnie Mouse - Dazzling Dancer, a hero under Hero Work, or a character at Snuggly Duckling.

## 🩺 Root Cause
- **Culprit:** 20 card files whose challenge trigger has no `defender` entry.
- **Why:** Without `defender`, the trigger does not look at what was challenged.

## ✅ Acceptance
- **Passes when:** "Whenever ... challenges another character" does not trigger when a location is challenged (CR 4.6.8: a location is not a character).
  > accepted: 2026-12-24 lorcana-cards/src/cards/card-text-accuracy.test.ts on the data before the fix: 33 of 35 fail, the 2 that pass are guards; on the fix 35 pass
- **Passes when:** Five tests; one scans the whole catalogue for this text without a defender check.
  > accepted: 2026-12-24 fivem ~/bld84 at ink/app 147b47e98: types clean, engine 1916 pass 0 fail, cards 12187 pass 0 fail, server adapter 54 pass 0 fail, format and lint clean
- **Fails if:** a card without this wording changes behaviour, or any suite test fails

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: lorcana-cards/src/cards/card-text-accuracy.test.ts on the data before the fix: 33 of 35 fail, the 2 that pass are guards; on the fix 35 pass (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: ink/app 4719c5888. 20 card files whose challenge trigger has no `defender` entry. (2026-12-24)
- [x] Step 3: Verify suite is green
  > evidence: fivem ~/bld84 at ink/app 147b47e98: types clean, engine 1916 pass 0 fail, cards 12187 pass 0 fail, server adapter 54 pass 0 fail, format and lint clean (2026-12-24)
