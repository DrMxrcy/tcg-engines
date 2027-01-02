---
id: 422
title: Bot ignores Resist when it counts damage
type: bug
version: 0.9.1
status: done
created: 2027-01-02
foundIn: 421
---

# 🐛 Plan 422: Bot ignores Resist when it counts damage
> Type: bug · Target: v0.9.1

## 🔍 Symptom & Reproduction
- **Observed:** Second review of 421, run on 12308678c: the bot reads keywordValues.Resist, but the engine writes the key in lower case, so Resist is always 0. In challenge-answer.ts (new in 421) the bot quests instead of a good challenge when Resist would stop the answer. In target-choice.ts (already in v0.9.0) it aims damage at a character that Resist saves.
- **Expected:** damage that is dealt is lowered by Resist before the bot decides whether a character is lost or banished; damage that is put is not.
- **Repro steps:** `bun test src/cards/bot-own-cards.test.ts` in `lorcana-cards`; the tests under "Plan 422".

## 🩺 Root Cause
- **Culprit:** `strategy/challenge-answer.ts` and `strategy/target-choice.ts` (`getLethalDamage`, `getEffectSize`).
- **Why:** they read `keywordValues.Resist`. The projection writes the keys in lower case (`projection/card-derived.ts`), and the type is a plain record of strings, so the type check could not see it.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2027-01-02 the tests under the plan number pass on 1f2482e23
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2027-01-02 4 tests fail on the old engine code, all pass on the fix
- **Fails if:** a style plays worse against v0.9.0 in the paired games (interval below 0.5), or a suite test fails.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: bot-own-cards.test.ts on the engine code of 12308678c: 4 tests fail (Resist target in three styles, answer damage in one) (2027-01-02)
- [x] Step 2: Apply the fix
  > evidence: 383b43712: bot-own-cards.test.ts and support-strike-bot.test.ts 55 pass / 0 fail, type checks and lint clean (2027-01-02)
- [x] Step 3: Verify suite is green
  > evidence: on 1f2482e23: engine 2259 pass / 1 skip / 0 fail, cards 12575 pass / 0 fail, simulator 1621 pass / 9 skip / 0 fail (387 files), type checks 0 errors, 240 random real-card games without a fault, bot games 240/96/96 (2/3/4 seats) all with a winner (2027-01-02)

## ⚖️ Rulings

- **Ruling (2027-01-02, agent):** Paired games against v0.9.0 on 1f2482e23. 12 decks with Resist and damage cards, 2496 games a style: board-control 0.505 (se 0.0017), aggressive 0.506 (se 0.0019), best-deck-aware 0.507 (se 0.0019). 11 decks with the answering abilities, 2112 games a style: 0.508 (se 0.0035), 0.501 (se 0.0009), 0.507 (se 0.0026). Tournament decks: exactly 0.500, they play none of the changed situations. No refused move.
