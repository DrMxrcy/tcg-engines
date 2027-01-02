---
id: 422
title: Bot ignores Resist when it counts damage
type: bug
version: 0.9.1
status: active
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
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** a style plays worse against v0.9.0 in the paired games (interval below 0.5), or a suite test fails.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: bot-own-cards.test.ts on the engine code of 12308678c: 4 tests fail (Resist target in three styles, answer damage in one) (2027-01-02)
- [x] Step 2: Apply the fix
  > evidence: 383b43712: bot-own-cards.test.ts and support-strike-bot.test.ts 55 pass / 0 fail, type checks and lint clean (2027-01-02)
- [ ] Step 3: Verify suite is green
