---
id: 421
title: Bot: some challenges that an opposing ability answers still count as free
type: bug
version: 0.9.1
status: done
created: 2027-01-01
bugsFound: 422, 423
---

# 🐛 Plan 421: Bot: some challenges that an opposing ability answers still count as free
> Type: bug · Target: v1.0.0

## 🔍 Symptom & Reproduction
- **Observed:** Release review of v0.9.0, reproduced on ce9371a62 with the freeChallenge step: two exerted Merida - Gifted Archer together finish the attacker (damage is not added up); in a game with 3 players an exerted Merida of a third player is not seen; Hydra - Deadly Serpent and Maid Marian answer through damage triggers; Tiana - Restaurant Owner lowers the attacker's strength or costs 3 ink; Belle - Hidden Archer and Flynn Rider - Charming Rogue make the challenger discard. The other way round, Fergus - Outpost Builder and Gunther - Interior Designer block some good challenges. The bot loses a little strength; no rule is broken and no game gets stuck.
- **Expected:** the free-challenge step counts what the abilities of every opponent take, and takes a challenge first only when the banished card is worth more.
- **Repro steps:** `bun test src/cards/bot-own-cards.test.ts` in `lorcana-cards`; the tests under "Plan 421".

## 🩺 Root Cause
- **Culprit:** `isChallengeAnswered` in `strategy/free-challenge.ts`.
- **Why:** it gave a yes or no for each ability alone, read only the cards of the defender's player, and knew only the challenge triggers. Damage from two cards was not added up, and triggers on damage or on a banish, lost strength, discards and lost lore were not read. A return to hand or an ability whose condition was not met always counted as an answer.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2027-01-02 every named card has a test that passes; an independent review found three over-blocks and one miss, all fixed with tests
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2027-01-02 8 tests fail on the old code, all pass on the fix
- **Fails if:** a style plays worse against v0.9.0 in the paired games (interval below 0.5), or a suite test fails.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: bot-own-cards.test.ts on the old engine code: 20 pass, 8 fail (2027-01-02)
- [x] Step 2: Apply the fix
  > evidence: 12308678c: strategy/challenge-answer.ts; bot-own-cards.test.ts 30 pass / 0 fail (2027-01-02)
- [x] Step 3: Verify suite is green
  > evidence: on 12308678c: engine 2259 pass / 1 skip / 0 fail, cards 12568 pass / 0 fail, simulator 1621 pass / 9 skip / 0 fail (387 files), type checks 0 errors, 240 random real-card games without a fault, bot games 240/96/96 (2/3/4 seats) all with a winner (2027-01-02)

## ⚖️ Rulings

- **Ruling (2027-01-02, agent):** 2112 paired games a style against v0.9.0 on 11 decks built around the affected cards: board-control 0.508 (se 0.0035), aggressive 0.501 (se 0.0009), best-deck-aware 0.507 (se 0.0026); no refused move. On the 1680 tournament-deck games the rate is exactly 0.500, because those decks hold none of these cards, so they say nothing about this change.
- **Ruling (2027-01-02, agent):** Tiana - Restaurant Owner counts as an answer also when the bot could pay the 3 ink: a challenge that costs 3 ink is not free.
