---
id: 277
title: Lorcana: "another" counts the card itself (Nick Wilde - Soggy Fox, Iago - Out of Reach)
type: bug
version: 0.8.4
status: done
created: 2026-12-24
---

# 🐛 Plan 277: Lorcana: "another" counts the card itself (Nick Wilde - Soggy Fox, Iago - Out of Reach)
> Type: bug · Target: v0.8.4

## 🔍 Symptom & Reproduction
- **Observed:** Found by the 2026-12-24 bug hunt (card text against data), reproduced on fivem at ink/app 890e74980. Read the card text and the rule again before fixing. 006-148 has no excludeSelf, so his own Support counts; 008-195 counts 2 exerted characters including himself.
- **Expected:** "Another" does not count the card itself.
- **Repro steps:** Give Nick Wilde - Soggy Fox Support: +2 strength from himself.

## 🩺 Root Cause
- **Culprit:** 006-148, 008-195, d23-008.
- **Why:** The conditions counted every character you have.

## ✅ Acceptance
- **Passes when:** "Another" does not count the card itself.
  > accepted: 2026-12-24 lorcana-cards/src/cards/card-text-accuracy.test.ts on the data before the fix: 33 of 35 fail, the 2 that pass are guards; on the fix 35 pass
- **Passes when:** Two tests, for Nick Wilde and for Iago both ready and exerted.
  > accepted: 2026-12-24 fivem ~/bld84 at ink/app 147b47e98: types clean, engine 1916 pass 0 fail, cards 12187 pass 0 fail, server adapter 54 pass 0 fail, format and lint clean
- **Fails if:** a card without this wording changes behaviour, or any suite test fails

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: lorcana-cards/src/cards/card-text-accuracy.test.ts on the data before the fix: 33 of 35 fail, the 2 that pass are guards; on the fix 35 pass (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: ink/app 4719c5888. 006-148, 008-195, d23-008. (2026-12-24)
- [x] Step 3: Verify suite is green
  > evidence: fivem ~/bld84 at ink/app 147b47e98: types clean, engine 1916 pass 0 fail, cards 12187 pass 0 fail, server adapter 54 pass 0 fail, format and lint clean (2026-12-24)
