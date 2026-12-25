---
id: 373
title: Lorcana: a client that knows only its own view refuses a few legal moves
type: bug
version: 0.8.9
status: planned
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
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** a client learns a card or a deck position its player may not know, or the board of a client that gets the full state changes

## 🛠️ Checklist
- [ ] Step 1: Write a reproduction test
- [ ] Step 2: Apply the fix
- [ ] Step 3: Verify suite is green
