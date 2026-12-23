---
id: 223
title: Lorcana: a look-and-play effect resolves a card its player is not allowed to play (Pete - Games Referee against Robin Hood - Sharpshooter)
type: bug
version: 0.8.2
status: planned
created: 2026-12-23
---

# 🐛 Plan 223: Lorcana: a look-and-play effect resolves a card its player is not allowed to play (Pete - Games Referee against Robin Hood - Sharpshooter)
> Type: bug · Target: v0.8.2

## 🔍 Symptom & Reproduction
- **Severity:** HIGH. Found by the 2026-12-22 adversarial review (.roadmap/notes/review-2026-12-22/).
- **Observed:** Under "can't play actions", the action picked for the play destination still resolves (+3 lore). By trace it also stays in the deck. Reproduced 2026-12-22.
- **Expected:** The forbidden card is not playable and none of its effects or play triggers happen.
- **Repro steps:** Pete is active; the opponent quests with Robin Hood and picks an action to play for free.
- **Repro test:** scry-play-ignores-cant-play-restriction.test.ts in .roadmap/notes/review-2026-12-22/; goes in lorcana-cards/src/cards/005/characters/

## 🩺 Root Cause
- **Culprit:** lorcana-engine/src/runtime-moves/resolution/action-effects/composed-effect-resolver.ts:2992 and scry-effect.ts:589
- **Why:** moveDestinationCards skips the blocked card, then the resolver post-processes the requested cards instead of the moved ones. The character branch has the same cause. Not checked: whether the app's picker offers the card.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** a legal free play from a look effect stops working.

## 🛠️ Checklist
- [ ] Step 1: Add the saved repro test and see it fail
- [ ] Step 2: Refuse restricted cards in scry validation and post-process only cards that moved.
- [ ] Step 3: Run the engine, card and adapter suites, types and lint on fivem; no new failures
