---
id: 144
title: Lorcana multiplayer: a player who leaves (concede, deck-out, forfeit, clock) is removed and the game goes on; last player wins
type: feature
version: 0.5.0
status: done
created: 2026-12-19
bugsFound: 199, 200, 202, 203, 204
---

# Plan 144: Lorcana multiplayer: a player who leaves (concede, deck-out, forfeit, clock) is removed and the game goes on; last player wins
> Type: feature · Target: v0.5.0

## 🎯 Target Scope & Boundaries
- **Core objective:** In a 3+ player game, a player who concedes, ends their turn with an empty deck, forfeits or runs out of clock leaves the game per CR 9.2.3: all their cards, effects and bag entries are removed, timed effects run to their stated end, and the game continues; the last player remaining wins (CR 1.8.1.3). Conceding loses (CR 2.3.3.4) and removes the player the same way. Two-player games behave exactly as today.
- **Out of scope:** Coconut; app UI; changing 2-player outcomes.

## 🏗️ Architectural Blueprint
- **Files to create:** engine test file for player removal (3 and 4 seats).
- **Files to modify:** submodules/lorcana/packages/lorcana/lorcana-engine/src/runtime-moves/moves/turn/pass-turn.ts (656-663 ends the whole match on deck-out), concede/forfeit/clock paths, turn-order and bag code that must skip removed players.
- **Schema/interface changes:** a removed-players list in game state (read by projections).
- **Downstream impact:** the app sees players leave instead of the game ending; 2-player unchanged.

## ✅ Acceptance
- **Passes when:** 3-player deck-out: that player is removed and play passes to the next remaining seat (CHORE-126 probe C126-A, .roadmap/notes/chore-126/c126-repro.test.ts, now passes)
  > accepted: 2026-12-20 3-player deck-out removes the player, play passes to the next seat; C126-A probe passes (hasGameEnded false, turnPlayer player_two)
- **Passes when:** concede, forfeit and clock in a 3/4-player game remove the player and their bag entries; last player wins; timed effects of a removed player end on schedule (CR 9.2.3 Pete example)
  > accepted: 2026-12-20 concede/forfeit/clock in 3-4 players remove the player and bag entries, last player wins, Pete restriction ends on schedule (13 removal tests)
- **Passes when:** 2-player fuzz: same winner, turns and moves on every seed as before; engine and card suites 0 new failures
  > accepted: 2026-12-20 2-player fuzz digest 16c38d8326d6e6e5 (24 games) identical before/after both commits; fivem at ink/app eea415c0f (batch: 144,193): engine 1710 pass / 1 fail (baseline); cards 11630 pass / 7 fail (generate-legacy-card-map, baseline); check-types types/engine/cards 0 errors
- **Fails if:** any 2-player outcome changes; removed player's cards stay in play or their triggers still resolve.

## 🚶 Step-by-Step Checklist
- [x] Step 1: 3/4-seat removal tests (fail first) -> target: submodules/lorcana/packages/lorcana/lorcana-engine/src/testing
  > evidence: player-removal.test.ts before: 2 pass 5 fail (hasGameEnded Expected false Received true; removed card still in play); rework tests before 9 pass 4 fail; ink/app 9b3f4edd9 (2026-12-20)
- [x] Step 2: Implement removal and last-player win -> target: submodules/lorcana/packages/lorcana/lorcana-engine/src/runtime-moves
  > evidence: removePlayerFromGame (cards to limbo, bag/delayed/pending of the leaver dropped, modifiers on their cards end), loseAndLeaveGame for concede/forfeit (loserId), deck-out removal, seat skipping, lore win excludes removed, priority handed on, End-of-Turn Phase runs on concede (engine assumption ruling, owner to confirm); lane executor; verifier (sonnet) PARTIAL -> rework 5210b2675 -> second verifier PARTIAL (mandatory-choice drop filed as BUG-194; loop cap reached); security review found pre-existing concede actor gap -> BUG-193 fixed in the same batch (2026-12-20)
- [x] Step 3: 2-player byte-identical check (fuzz diff) and suites -> target: test box
  > evidence: 2-player fuzz digest identical (16c38d8326d6e6e5, 24 games); fivem at ink/app eea415c0f (batch: 144,193): engine 1710 pass / 1 fail (baseline); cards 11630 pass / 7 fail (generate-legacy-card-map, baseline); check-types types/engine/cards 0 errors (2026-12-20)

## 📚 Sources
- Research: .roadmap/notes/coconut-2026-12-19/ (official CR 2.3.0, staff Discord rulings, community findings, card audit, probes); CHORE-126 cross-check note.

## ⚖️ Rulings

- **Ruling (2026-12-20, engine):** 2026-12-20 (engine assumption, owner to confirm): when the active player concedes, the normal End-of-Turn Phase still runs for the remaining players (end-of-turn triggers, cleanup). The CR does not say (2.3.3.4 conceding loses; 9.2.3 leave immediately; 3.4.1 starts when the active player declares the end of the turn). Alternative: skip straight to the next player's turn. Removed player's optional/discard choices for others are answered with nothing; mandatory ones are BUG-194.
- **Ruling (2026-12-26, agent):** Checked 2026-12-26: the rulebooks of August 2024 and February 2025 (3.2.1.2) said the game goes on to the next player's turn after any other effects have resolved; the sentence is gone since 2.0. No current card shows a difference with the End-of-Turn Phase the engine runs, so it stays.
