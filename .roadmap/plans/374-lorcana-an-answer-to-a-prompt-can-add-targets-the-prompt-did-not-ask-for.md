---
id: 374
title: Lorcana: an answer to a prompt can add targets the prompt did not ask for
type: bug
version: 0.8.9
status: done
created: 2026-12-24
---

# 🐛 Plan 374: Lorcana: an answer to a prompt can add targets the prompt did not ask for
> Type: bug · Target: v0.8.9

## 🔍 Symptom & Reproduction
- **Observed:** Found by the review of plan 372, tried by the reviewer. resolveEffect accepts card targets next to the choice of This Is Business (set 14) and next to the scry of Let's Get Dangerous (set 11): a card of the opponent's deck counts as chosen (be-chosen event), while an id of unseen ink is ignored. So a player who sends one guess and undoes can tell which cards are ink. Older than v0.8.8. Not checked: whether it can fire a "when chosen" ability. The app is not affected as long as it builds answers from the choices the server listed.
- **Expected:** An answer takes only the cards or players the prompt asks for. Cards sent along with the choice of a mode count only when that mode would ask this player for them right away; anything else is refused with INVALID_ACTION_TARGET and nothing counts as chosen.
- **Repro steps:** Play an action "choose one: draw a card, or gain 1 lore" and answer {choiceIndex: 0, targets: [an opposing character with a be-chosen trigger]}: the answer succeeds and the character counts as chosen. The same in resolveEffect, resolveBag and playCard.

## 🩺 Root Cause
- **Culprit:** runtime-moves/resolution/resolve-effect.ts, resolve-bag.ts and moves/core/play-card.ts; automation/planner.ts for the bot.
- **Why:** Targets sent with a choiceIndex, a scry answer or a card name were passed on without comparing them with what is asked. The bot relied on it: it sent the cards of every mode with each mode.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-25 early-targets.test.ts 16/0 through resolveEffect, resolveBag and playCard; independent reviewer (sonnet, third pass): no stray card accepted on the real cards, no answer tells a hidden id from an unknown one
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-25 Old code: 5 of the 11 first tests and 5 of the 5 wrapped-choice tests fail, 10 bot tests fail on the version before the planner fix; new code: all pass
- **Fails if:** a legal answer to the prompt the player sees is refused, or the bot can no longer play or answer a "choose one" card

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: early-targets.test.ts and choose-one-bot.test.ts: fail on the old code, pass on the new (2026-12-25)
- [x] Step 2: Apply the fix
  > evidence: ink/app b8dd76b99, 4179fc5aa, 9e63a62b3, 15b88278d, c04c31e68; reviewed three times by an independent reviewer (sonnet), its findings fixed or recorded as a ruling (2026-12-25)
- [x] Step 3: Verify suite is green
  > evidence: Suites at 08d92ae62: engine 2117/0, cards 12351/0, adapter 60/0, interaction 61/0, types 78/0, type checks clean; 180 bot games (100 with 2, 40 with 3, 40 with 4 seats) all end with a winner, no failed move; the bot starts and finishes 11124 plays, quests and abilities over every card, 0 stuck, no card lost against v0.8.8 (2026-12-25)

## ⚖️ Rulings

- **Ruling (2026-12-25, agent):** Cards for a later step of a mode are asked for in a second step. Wrong Lever! (the character behind "if you do") and the second mode of This Is Business took them together with the mode before; that is now refused, because the engine can't know yet whether the question comes. Answering prompt by prompt, as the app does, is unchanged.
- **Ruling (2026-12-25, agent):** The same goes for a mode that is itself a "you may" (Woody - Helping a Friend and Buzz Lightyear - Providing Cover, playing a card for free): choose the mode first, the engine then asks for the card. A choice behind another step of a sequence is not checked against its mode; no card has a harmful one.
- **Ruling (2026-12-25, owner):** The owner approves the rulings above (2026-12-25). They are choices of the engine, not card rules, so there is no official answer to compare them with.
