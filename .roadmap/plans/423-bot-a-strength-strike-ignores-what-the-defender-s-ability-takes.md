---
id: 423
title: Bot: a strength strike ignores what the defender's ability takes
type: bug
version: 0.9.1
status: done
created: 2027-01-02
foundIn: 421
---

# 🐛 Plan 423: Bot: a strength strike ignores what the defender's ability takes
> Type: bug · Target: v0.9.1

## 🔍 Symptom & Reproduction
- **Observed:** Second review of 421, by reading: strength-strike.ts only refuses a challenge with an infinite answer cost. A finite cost (the character Gunther - Interior Designer makes the bot return, discards, lost lore) is not weighed against the kill. v0.9.0 refused the Gunther case.
- **Expected:** the strike is planned only when the kill is worth more than what the ability takes, less the value of the defender when the challenge banishes it.
- **Repro steps:** `bun test src/cards/support-strike-bot.test.ts` in `lorcana-cards`; the test under "Plan 423" (Wasabi, Belle - Hidden Archer and ten cards in hand).

## 🩺 Root Cause
- **Culprit:** `findStrikes` in `strategy/strength-strike.ts`.
- **Why:** it compared the cost of the answer with infinity only.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2027-01-02 the tests under the plan number pass on 1f2482e23
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2027-01-02 the test fails in all three styles on the old engine code and passes on the fix
- **Fails if:** a style plays worse against v0.9.0 in the paired games (interval below 0.5), or a suite test fails.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: support-strike-bot.test.ts on the engine code of 12308678c: the Belle - Hidden Archer test fails in all three styles (2027-01-02)
- [x] Step 2: Apply the fix
  > evidence: 1f2482e23: bot-own-cards.test.ts and support-strike-bot.test.ts 55 pass / 0 fail, type checks and lint clean (2027-01-02)
- [x] Step 3: Verify suite is green
  > evidence: on 1f2482e23: engine 2259 pass / 1 skip / 0 fail, cards 12575 pass / 0 fail, simulator 1621 pass / 9 skip / 0 fail (387 files), type checks 0 errors, 240 random real-card games without a fault, bot games 240/96/96 (2/3/4 seats) all with a winner (2027-01-02)

## ⚖️ Rulings

- **Ruling (2027-01-02, agent):** An exerted Tiana - Restaurant Owner also stops a strike whose challenge would not banish the defender: her -3 strength lowers the strike itself, so the planned kill is not certain.
