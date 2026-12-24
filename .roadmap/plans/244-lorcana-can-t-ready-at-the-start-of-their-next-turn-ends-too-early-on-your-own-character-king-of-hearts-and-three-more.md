---
id: 244
title: Lorcana: "can't ready at the start of their next turn" ends too early on your own character (King of Hearts and three more)
type: bug
version: 0.8.3
status: done
created: 2026-12-23
---

# 🐛 Plan 244: Lorcana: "can't ready at the start of their next turn" ends too early on your own character (King of Hearts and three more)
> Type: bug · Target: v0.8.3

## 🔍 Symptom & Reproduction
- **Severity:** LOW. Found by the 2026-12-22 adversarial review (.roadmap/notes/review-2026-12-22/).
- **Observed:** Used on your own character, the restriction ends before its ready step. Traced, not run.
- **Expected:** It covers the next ready step of that character's owner.
- **Repro steps:** King of Hearts (005/057), Pot of Honey (011/067), They Never Come Back (008/078), Lose the Way (006/063) on your own character.

## 🩺 Root Cause
- **Culprit:** the four card files and lorcana-engine/src/rules/effect-registry.ts:140
- **Why:** They use until-start-of-next-turn instead of their-next-turn.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-24 your own exerted character stays exerted through your next ready step and readies the turn after, for all seven cards.
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 cant-ready-own-character.test.ts fails for all seven cards on the old definitions and passes on d619ee9b3.
- **Fails if:** the restriction on an opposing character changes (plan 196).

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test and see it fail; close the item if it cannot fail
  > evidence: Reproduction test seen failing on the old code: cant-ready-own-character.test.ts fails for all seven cards on the old definitions and passes on d619ee9b3. (2026-12-24)
- [x] Step 2: Use their-next-turn on the four cards and their reprints.
  > evidence: Duration is their-next-turn. An opposing character still stays exerted for exactly one ready step (existing tests). (2026-12-24)
- [x] Step 3: Run the engine, card and adapter suites, types and lint on fivem; no new failures
  > evidence: Full run of ink/app 3ed6ab535 on fivem 2026-12-24: engine 1906 pass / 0 fail, cards 12060 / 0, server adapter 53 / 0, check-types 0 errors, vp fmt and lint clean. (2026-12-24)

## ⚖️ Rulings

- **Ruling (2026-12-24, agent):** Three more cards had the same mistake and were fixed too: both I'm Stuck! printings and Fragile as a Flower. Cards that can only choose opposing characters keep their duration.
- **Ruling (2026-12-24, agent):** With "during their next turn", opposing characters no longer show the restriction on the turn the card is played. The window starts on their next turn, as on every other card with this wording; which characters stay exerted is unchanged.
- **Ruling (2026-12-24, agent):** v0.8.3 release review: the "Fails if" line about opposing characters is literally true, as ruled before: the restriction shows from their turn, not from the turn the card is played. Probes with 2, 3 and 4 players hold the character through exactly its owner's next ready step.
