---
id: 223
title: Lorcana: a look-and-play effect resolves a card its player is not allowed to play (Pete - Games Referee against Robin Hood - Sharpshooter)
type: bug
version: 0.8.2
status: done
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
  > accepted: 2026-12-23 195-pete-games-referee-look-and-play.test.ts: the forbidden action is refused, no lore, and the player can go on
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-23 at 5b6497aa5 both look-and-play tests and the Genie - Powers Unleashed test fail; at 9fbde8ec6 they pass
- **Fails if:** a legal free play from a look effect stops working.

## 🛠️ Checklist
- [x] Step 1: Add the saved repro test and see it fail
  > evidence: Saved repro test added; fails at 5b6497aa5 (2026-12-23)
- [x] Step 2: Refuse restricted cards in scry validation and post-process only cards that moved.
  > evidence: 9fbde8ec6: one isCardPlayRestricted check used by the look validator, the resolver, "play for free" effects and the bot; only cards that moved are post-processed. Beyond the plan: "play for free" effects ignored static restrictions (Genie against Tiana) (2026-12-23)
- [x] Step 3: Run the engine, card and adapter suites, types and lint on fivem; no new failures
  > evidence: fivem at 96f4c1640: engine 1879 pass / 1 fail, cards 12041 pass / 7 fail, server adapter 52 pass / 0 fail; the failure names equal those of 5b6497aa5 (admission test, 7x generate-legacy-card-map). tsc clean for engine, cards and types (the adapter reports only missing modules of the unbuilt agnostic-simulator packages), vp lint and fmt clean on the 46 changed files. Fuzz: 200 of 200 two-player games equal to 5b6497aa5, no stale registry in 60 games with LORCANA_STATIC_REGISTRY_VERIFY=1, 3- and 4-seat Pod gates pass (40 games each). Reviews: independent verifier (sonnet) on the batch, 5 findings, 5 acted on; the changes made after it had only self-review and the automated commit security review. (2026-12-23)

## ⚖️ Rulings

- **Ruling (2026-12-24, agent):** 2026-12-24: v0.8.2 release review (independent verifier) found the item only partly fixed: "play for free" effects still offered a forbidden card in the picker and to the bot, and choosing it used up the effect with nothing played (Genie - Powers Unleashed against Gizmoduck - Duckburg Defender). Fixed in ink/app a9f70f0f2: the picker, the choice validator, target analysis, the bot and the resolver share one check. When no card can be played the player is not asked, as for any impossible free play (plan 217); two older card tests asserted the old question and were updated.
