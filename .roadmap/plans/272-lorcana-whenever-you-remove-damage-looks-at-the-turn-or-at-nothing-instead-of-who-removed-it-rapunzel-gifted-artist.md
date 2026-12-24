---
id: 272
title: Lorcana: "whenever you remove damage" looks at the turn or at nothing instead of who removed it (Rapunzel - Gifted Artist, Grand Pabbie, Isabela Madrigal - Caring Cultivator)
type: bug
version: 0.8.4
status: done
created: 2026-12-24
---

# 🐛 Plan 272: Lorcana: "whenever you remove damage" looks at the turn or at nothing instead of who removed it (Rapunzel - Gifted Artist, Grand Pabbie, Isabela Madrigal - Caring Cultivator)
> Type: bug · Target: v0.8.4

## 🔍 Symptom & Reproduction
- **Observed:** Found by the 2026-12-24 bug hunt (card text against data), reproduced on fivem at ink/app 890e74980. Read the card text and the rule again before fixing. Rapunzel 002-019 and Grand Pabbie 002-148 miss your own healing on the opponent's turn; Isabela 012-019 gains lore when the opponent heals your character. A source filter (sourceController: "you") fits all three.
- **Expected:** Only damage removed by your own cards counts, on any turn.
- **Repro steps:** Heal your character with your own ability on the opponent's turn (Rapunzel, Grand Pabbie gave nothing), or let an opponent heal it (Isabela gave lore).

## 🩺 Root Cause
- **Culprit:** Rapunzel 002-019 and promo, Grand Pabbie 002-148 and 009-150 used "during your turn"; Isabela 012-019 and 012-224 checked nothing.
- **Why:** "Whenever you remove damage" is about who removes it, not whose turn it is.

## ✅ Acceptance
- **Passes when:** Only damage removed by your own cards counts, on any turn.
  > accepted: 2026-12-24 lorcana-cards/src/cards/card-text-accuracy.test.ts on the data before the fix: 33 of 35 fail, the 2 that pass are guards; on the fix 35 pass
- **Passes when:** Three tests: own turn, opponent's turn, opponent's healing.
  > accepted: 2026-12-24 fivem ~/bld84 at ink/app 147b47e98: types clean, engine 1916 pass 0 fail, cards 12187 pass 0 fail, server adapter 54 pass 0 fail, format and lint clean
- **Fails if:** a card without this wording changes behaviour, or any suite test fails

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: lorcana-cards/src/cards/card-text-accuracy.test.ts on the data before the fix: 33 of 35 fail, the 2 that pass are guards; on the fix 35 pass (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: ink/app 4719c5888. Rapunzel 002-019 and promo, Grand Pabbie 002-148 and 009-150 used "during your turn"; Isabela 012-019 and 012-224 checked nothing. (2026-12-24)
- [x] Step 3: Verify suite is green
  > evidence: fivem ~/bld84 at ink/app 147b47e98: types clean, engine 1916 pass 0 fail, cards 12187 pass 0 fail, server adapter 54 pass 0 fail, format and lint clean (2026-12-24)
