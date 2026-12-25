---
id: 376
title: Lorcana: a card sent along with an opponent's discard tells whether it is in their hand
type: bug
version: 0.8.9
status: done
created: 2026-12-25
---

# 🐛 Plan 376: Lorcana: a card sent along with an opponent's discard tells whether it is in their hand
> Type: bug · Target: v0.8.9

## 🔍 Symptom & Reproduction
- **Observed:** Found by the review of plans 370 and 373. Sudden Chill (each opponent chooses and discards a card) played with a target: an id from the opponent's deck is refused, an id from their hand is accepted and stored with their choice. A refused guess costs nothing, so a changed client can find out which cards are in a hand. Older than v0.8.9. The app is not affected as long as it builds answers from the choices the server listed.
- **Expected:** A move that names a card in another player's hand gets the same refusal as one that names a card in a deck or facedown ink, whatever the card asks for.
- **Repro steps:** Play Sudden Chill or Sign the Scroll over a connection (or with dispatch and sentByPlayer) with an opponent's card as target, in a game of 2 or 3 players: a deck id is refused, a hand id is accepted.

## 🩺 Root Cause
- **Culprit:** runtime-game/definition.ts, readClientInput; runtime-moves/resolution/early-targets.ts.
- **Why:** Only ids of unseen ink were hidden in a player's message. The first fix looked at who has to choose and missed effects on each opponent with 3 players; the message itself is now read without ids of unseen hand cards. The check of who chooses stays, because it also stops the player of Gunther - Interior Designer from choosing the opponent's character.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-25 The reviewer's own 104 probes (12 cards and more, 2 and 3 players, hand, deck and ink of each opponent) are all refused, hand, deck and ink with the same text
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-25 early-targets.test.ts: the 3-player case fails on the code before the last fix and the discard case on the code before the first; both pass now
- **Fails if:** a player can no longer choose from a hand they were shown, or the player who has to choose can no longer answer

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: Suites at 1ed9b9ee7: engine 2120/0, cards 12352/0, adapter 60/0, interaction 61/0, types 78/0, simulator 1623/0, type checks clean. 180 bot games with 2, 3 and 4 players all end with a winner, no failed move. Independent review by a verifier (sonnet) at 15b88278d and 051e0b651; the last fix (1ed9b9ee7) had self-review and the reviewer's own probes only. (2026-12-25)
- [x] Step 2: Apply the fix
  > evidence: Suites at 1ed9b9ee7: engine 2120/0, cards 12352/0, adapter 60/0, interaction 61/0, types 78/0, simulator 1623/0, type checks clean. 180 bot games with 2, 3 and 4 players all end with a winner, no failed move. Independent review by a verifier (sonnet) at 15b88278d and 051e0b651; the last fix (1ed9b9ee7) had self-review and the reviewer's own probes only. (2026-12-25)
- [x] Step 3: Verify suite is green
  > evidence: Suites at 1ed9b9ee7: engine 2120/0, cards 12352/0, adapter 60/0, interaction 61/0, types 78/0, simulator 1623/0, type checks clean. 180 bot games with 2, 3 and 4 players all end with a winner, no failed move. Independent review by a verifier (sonnet) at 15b88278d and 051e0b651; the last fix (1ed9b9ee7) had self-review and the reviewer's own probes only. (2026-12-25)

## ⚖️ Rulings

- **Ruling (2026-12-25, agent):** A card on a deck may still be named by its id, because a look at the top cards can be answered while the card is played. A choice from an opponent's hand can't be answered before the hand is shown.
- **Ruling (2026-12-25, agent):** Release review of v0.8.9: a card in another player's hand is refused unless a prompt of this player offers it, also when the hand is already revealed. The Bare Necessities is therefore answered in two steps. The player of a card can't name what an opponent discards, whoever sends the move.
- **Ruling (2026-12-25, owner):** The owner approves the rulings above (2026-12-25). They are choices of the engine, not card rules, so there is no official answer to compare them with.
