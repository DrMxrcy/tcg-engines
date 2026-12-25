---
id: 380
title: Lorcana: a refused guess tells which cards are on top of your own deck
type: bug
version: 0.8.10
status: done
created: 2026-12-25
---

# 🐛 Plan 380: Lorcana: a refused guess tells which cards are on top of your own deck
> Type: bug · Target: v0.8.10

## 🔍 Symptom & Reproduction
- **Observed:** Release review of v0.8.9: with Develop Your Brain a destinations answer sent while playing the card is accepted for the top two cards and refused for others, so a player with sentByPlayer or a connection can test ids for free. Same on 2c87370d2.
- **Expected:** A guess at unseen cards costs as much as playing without one.
- **Repro steps:** guesses-while-playing.test.ts, "a guess at the cards on a deck": Develop Your Brain with the right and with wrong cards.

## 🩺 Root Cause
- **Culprit:** runtime-game/definition.ts, readClientInput; core/engine/server-engine.ts
- **Why:** A deck card may be named along with the play, and only wrong ones were refused, before anything was paid. Refusing all of them breaks 124 existing tests that answer a look in one move, so a refused guess is now taken out and the card is played without it.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-25 a wrong guess costs the play and the player is asked; verifier: 103 cards, 1856 right and wrong pairs, no free refusal
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-25 guesses-while-playing.test.ts fails on d908535f0, passes now
- **Fails if:** any suite failure, or a refused guess that leaves the card in hand while the right one is played

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: guesses-while-playing.test.ts fails on d908535f0, passes now; engine 2123/0, cards 12370/0, adapter 60/0, interaction 61/0, types 78/0, type checks clean at c64680299; independent verifier (sonnet) CONFIRMED after one round of fixes; spec pass was self-review (2026-12-25)
- [x] Step 2: Apply the fix
  > evidence: guesses-while-playing.test.ts fails on d908535f0, passes now; engine 2123/0, cards 12370/0, adapter 60/0, interaction 61/0, types 78/0, type checks clean at c64680299; independent verifier (sonnet) CONFIRMED after one round of fixes; spec pass was self-review (2026-12-25)
- [x] Step 3: Verify suite is green
  > evidence: guesses-while-playing.test.ts fails on d908535f0, passes now; engine 2123/0, cards 12370/0, adapter 60/0, interaction 61/0, types 78/0, type checks clean at c64680299; independent verifier (sonnet) CONFIRMED after one round of fixes; spec pass was self-review (2026-12-25)

## ⚖️ Rulings

- **Ruling (2026-12-25, agent):** A refused guess at unseen deck cards is taken out and the card is played without it, instead of refusing every such answer: 124 existing tests answer a look in the same move.
- **Ruling (2026-12-25, owner):** The owner approves the rulings above (2026-12-25). They are choices of the engine, not card rules, so there is no official answer to compare them with.
