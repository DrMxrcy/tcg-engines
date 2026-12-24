---
id: 279
title: Lorcana: "that character" effects still banish or damage a card that already left play (Kuzco - Temperamental Emperor, Merida, Queen of Hearts)
type: bug
version: 0.8.4
status: planned
created: 2026-12-24
---

# 🐛 Plan 279: Lorcana: "that character" effects still banish or damage a card that already left play (Kuzco - Temperamental Emperor, Merida, Queen of Hearts)
> Type: bug · Target: v0.8.4

## 🔍 Symptom & Reproduction
- **Observed:** Found by the 2026-12-24 bug hunt (rules interactions), reproduced on fivem at ink/app 890e74980. HIGH. banish-effect.ts:53-142 and deal-damage-effect.ts:119-242 never check that the target is still in play, move it to the discard from wherever it is and emit cardBanished again (CR 7.1.6: it is a new card; banish is from play). Iago - Reappearing Parrot challenges Kuzco, both are banished, Iago returns to hand, NO TOUCHY! then takes him out of the hand. Watchers such as Lyle Tiberius Rourke count one banishment twice, and so do turn counters. Fire the Cannons! with Merida - Formidable Archer does the same. A returned Basil gets damage in hand. In 3-player games a card of a player who left goes to the discard (CR 9.2.3). Repro tests: zz-rvh3-rep, rep3 and rep4 of the hunt.
- **Expected:**
- **Repro steps:**

## 🩺 Root Cause
- **Culprit:**
- **Why:**

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** <previously green test or adjacent behavior breaks>

## 🛠️ Checklist
- [ ] Step 1: Write a reproduction test
- [ ] Step 2: Apply the fix
- [ ] Step 3: Verify suite is green
