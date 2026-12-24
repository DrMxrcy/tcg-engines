---
id: 279
title: Lorcana: "that character" effects still banish or damage a card that already left play (Kuzco - Temperamental Emperor, Merida, Queen of Hearts)
type: bug
version: 0.8.4
status: done
created: 2026-12-24
bugsFound: 331, 336, 338
---

# 🐛 Plan 279: Lorcana: "that character" effects still banish or damage a card that already left play (Kuzco - Temperamental Emperor, Merida, Queen of Hearts)
> Type: bug · Target: v0.8.4

## 🔍 Symptom & Reproduction
- **Observed:** Found by the 2026-12-24 bug hunt (rules interactions), reproduced on fivem at ink/app 890e74980. HIGH. banish-effect.ts:53-142 and deal-damage-effect.ts:119-242 never check that the target is still in play, move it to the discard from wherever it is and emit cardBanished again (CR 7.1.6: it is a new card; banish is from play). Iago - Reappearing Parrot challenges Kuzco, both are banished, Iago returns to hand, NO TOUCHY! then takes him out of the hand. Watchers such as Lyle Tiberius Rourke count one banishment twice, and so do turn counters. Fire the Cannons! with Merida - Formidable Archer does the same. A returned Basil gets damage in hand. In 3-player games a card of a player who left goes to the discard (CR 9.2.3). Repro tests: zz-rvh3-rep, rep3 and rep4 of the hunt.
- **Expected:** An effect that names a character does nothing to it once it has left play: it is a new card (CR 7.1.6), and only cards in play are banished, damaged or exerted.
- **Repro steps:** Iago - Reappearing Parrot challenges Kuzco - Temperamental Emperor, both are banished, Iago returns to hand, then Kuzco's owner accepts NO TOUCHY!. Or: Fire the Cannons! with Merida - Formidable Archer banishes a character, then STEADY AIM resolves. Or: Stitch - Rock Star with a played character that has already left play.

## 🩺 Root Cause
- **Culprit:** banish-effect.ts, deal-damage-effect.ts, exert-effect.ts
- **Why:** None of the three looked at the zone of the target before acting on it.

## ✅ Acceptance
- **Passes when:** a card that already left play stays where it is, no second banishment is counted, and Stitch draws nothing
  > accepted: 2026-12-24 bun test 084-kuzco, 191-merida, rock-star: all pass at 895df8c69 and ea9caedc0
- **Passes when:** the new tests for Kuzco, Merida and Stitch fail on the old code and pass on the fix
  > accepted: 2026-12-24 old code: Kuzco expected "hand" got "discard"; Merida expected 4 lore got 3; Stitch expected 3 cards in deck got 2; all pass with the fix
- **Fails if:** an exert effect stops working on ink cards, or any suite test fails

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: tests in 084-kuzco-temperamental-emperor, 191-merida-formidable-archer and 023-stitch-rock-star (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: ink/app 895df8c69 and ea9caedc0 (2026-12-24)
- [x] Step 3: Verify suite is green
  > evidence: engine 1910/0, cards 12135/0, server adapter 54/0, types 0 on fivem at 266acd8db (2026-12-24)

## ⚖️ Rulings

- **Ruling (2026-12-24, agent):** Self-reviewed for spec and quality; an independent review of the 0.8.4 engine diff follows before release. Effects that only give a keyword, restriction or ability were left alone: they write to a card that already left play, which has no known visible result.
