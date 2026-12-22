---
id: 209
title: Lorcana: with no playable Robot, the planner offers Syndrome - Out for Revenge answers that do nothing (cards in play, non-Robots, too expensive Robots)
type: bug
version: 0.7.0
status: done
created: 2026-12-22
foundIn: 157
bugsFound: 213, 214, 215, 216, 217
---

# 🐛 Plan 209: Lorcana: with no playable Robot, the planner offers Syndrome - Out for Revenge answers that do nothing (cards in play, non-Robots, too expensive Robots)
> Type: bug · Target: v0.7.0

## 🔍 Symptom & Reproduction
- **Observed:** App report on 0.5.0, confirmed at ink/app 161274836: 30 answers offered (accept and decline variants with targets), all 30 moved no card.
- **Expected:** Only Robots in hand with cost 8 or less, each alone or with a legal Shift base, and one decline without targets. With no such Robot, no question at all.
- **Repro steps:** Quest with Syndrome - Out for Revenge, return a cost 9 Robot from the discard, and list the bot's answers to the free play (012/characters/172 test, "bot answers to the free play").

## 🩺 Root Cause
- **Culprit:** `composed-effect-resolver.ts` (optional), `play-card-effect.ts` (`validatePlayCardEffectSelection`), `resolve-effect.ts` and `automation/planner.ts` (`buildResolutionVariants`).
- **Why:** The check that skips an impossible "you may play" looked at card type and cost but not at the filter, the validator only refused unplayable cards for name-restricted effects, and the planner paired every target with a decline. A trigger resolved straight from the bag never ran the validator at all (Fergus, Kronk, Prince Naveen, Jim Hawkins, Aladdin, Pocahontas): an unplayable card was accepted and the trigger was used up. With one decline without targets, the deck-aware bot scored that decline above accepting an effect on its own card; it now weighs it level with the best accepted answer. The same cause gave empty or duplicate answers for Vine Pod, The Return of Hercules, Chernabog, Woody and others.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-22 new tests in Syndrome 172, Just in Time, When You Need Help, Fergus 194, Sulley 024 and John Silver 109 fail before, pass after; final gate on ink/app e0428a6c9 (fivem): engine 1874 pass/1 known fail, cards 11945 pass/7 known fail, adapter 52 pass, types clean; 2-player 1 of 200 games plays differently, 3/4-seat 500 of 500 games won without issues
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-22 new tests in Syndrome 172, Just in Time, When You Need Help, Fergus 194, Sulley 024 and John Silver 109 fail before, pass after
- **Fails if:** a card that can legally be played for free is no longer offered or accepted, or a suite failure outside the baseline appears.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: new tests in Syndrome 172, Just in Time, When You Need Help, Fergus 194, Sulley 024 and John Silver 109 fail before, pass after (2026-12-22)
- [x] Step 2: Apply the fix
  > evidence: commits 6ac36f4de, bf9b6e0c5, 7426c4002, e0428a6c9; independent verifier read-through of the first commit found no legal play refused and the trigger-bag gap, fixed in bf9b6e0c5; later commits self-reviewed (2026-12-22)
- [x] Step 3: Verify suite is green
  > evidence: final gate on ink/app e0428a6c9 (fivem): engine 1874 pass/1 known fail, cards 11945 pass/7 known fail, adapter 52 pass, types clean; 2-player 1 of 200 games plays differently, 3/4-seat 500 of 500 games won without issues; the 4 games with a different choice each traced to an unplayable card or a needless decline target (2026-12-22)
