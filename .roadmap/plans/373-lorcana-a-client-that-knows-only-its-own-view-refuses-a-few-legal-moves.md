---
id: 373
title: Lorcana: a client that knows only its own view refuses a few legal moves
type: bug
version: 0.8.9
status: done
created: 2026-12-24
---

# 🐛 Plan 373: Lorcana: a client that knows only its own view refuses a few legal moves
> Type: bug · Target: v0.8.9

## 🔍 Symptom & Reproduction
- **Observed:** Found while building plan 370. The client checks a move on its own state before it sends it. There the other player's hand and deck are empty, so rules that count them give a wrong answer. A probe over both suites with clients on their own view found 9 legal moves refused, in tests of Tiana - Celebrating Princess and Gizmoduck - Duckburg Defender ("can't play actions" while a hand is empty), Pull the Lever! and Trust In Me (choice not legal), and Baloo - Carefree Bear (choiceIndex), and one card played out of limbo (CARD_INSTANCE_NOT_REGISTERED: hidden:limbo:player_one:0). Tests did not show it because their clients get the full state. The app does not use this client. The release review of v0.8.8 found more with `filterConnections` on: a quest with Ichabod Crane - Bookish Schoolmaster and 2 ink throws CARD_INSTANCE_NOT_REGISTERED: hidden:inkwell:player_one:0 when the client builds its board, also on a new sync; the exception leaves the server's broadcast loop, so later connections get no update; the opponent's hand is empty instead of facedown cards; and the player's own ink has slot ids. 3 of 40 bot games with such clients threw.
- **Expected:** A client that gets only its own view shows the board the server projects for its player, refuses no legal move and never throws. A client that fails does not keep the update from the others.
- **Repro steps:** Make a game with filterConnections: true, 2 cards in your inkwell and Ichabod Crane - Bookish Schoolmaster in play, and quest: the client throws CARD_INSTANCE_NOT_REGISTERED. Or play an action against an exerted Tiana - Celebrating Princess whose owner has cards in hand: the client refuses it.

## 🩺 Root Cause
- **Culprit:** core/engine/server-engine.ts (what is sent, and the broadcast loop), core/engine/client-engine.ts and lorcana-client.ts.
- **Why:** The filtered view leaves hidden cards out or replaces them by slot ids the client can't look up, so counts are wrong and lookups throw. The server now sends a connection state in which every hidden card is a facedown slot (runtime-game/connection-state.ts), and the client knows such slots.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-25 Ichabod Crane, Tiana, Pull the Lever!, Trust In Me and Cursed Merfolk play on a client with its own view; a filtered client beside every engine and card test refused no legal move and never threw; independent reviewer (sonnet): 114 random games, about 633000 checks, no hidden id sent and no move refused
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-25 own-view-client.test.ts in the cards and the engine: 5 of 5 and 3 of 3 fail on the old code, and the 2 cases added after the review fail on the code before them; all pass now
- **Fails if:** a client learns a card or a deck position its player may not know, or the board of a client that gets the full state changes

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: Suites at 1ed9b9ee7: engine 2120/0, cards 12352/0, adapter 60/0, interaction 61/0, types 78/0, simulator 1623/0, type checks clean. 180 bot games with 2, 3 and 4 players all end with a winner, no failed move. Independent review by a verifier (sonnet) at 15b88278d and 051e0b651; the last fix (1ed9b9ee7) had self-review and the reviewer's own probes only. (2026-12-25)
- [x] Step 2: Apply the fix
  > evidence: Suites at 1ed9b9ee7: engine 2120/0, cards 12352/0, adapter 60/0, interaction 61/0, types 78/0, simulator 1623/0, type checks clean. 180 bot games with 2, 3 and 4 players all end with a winner, no failed move. Independent review by a verifier (sonnet) at 15b88278d and 051e0b651; the last fix (1ed9b9ee7) had self-review and the reviewer's own probes only. (2026-12-25)
- [x] Step 3: Verify suite is green
  > evidence: Suites at 1ed9b9ee7: engine 2120/0, cards 12352/0, adapter 60/0, interaction 61/0, types 78/0, simulator 1623/0, type checks clean. 180 bot games with 2, 3 and 4 players all end with a winner, no failed move. Independent review by a verifier (sonnet) at 15b88278d and 051e0b651; the last fix (1ed9b9ee7) had self-review and the reviewer's own probes only. (2026-12-25)

## ⚖️ Rulings

- **Ruling (2026-12-25, agent):** Accepted differences between the client's board and the server's: ids of hidden cards inside effects are left out instead of masked, so a bag entry of another player can show a different label or prompt kind to a player who does not choose; and before the server answers, a search of the own deck looks as if it found nothing. A client handler that throws still makes the sender's result a failure, although the server and the other clients have the move. A deck search lists the cards in deck order, because the player looks through the deck and it is shuffled afterwards.
- **Ruling (2026-12-25, owner):** The owner approves the rulings above (2026-12-25). They are choices of the engine, not card rules, so there is no official answer to compare them with.
