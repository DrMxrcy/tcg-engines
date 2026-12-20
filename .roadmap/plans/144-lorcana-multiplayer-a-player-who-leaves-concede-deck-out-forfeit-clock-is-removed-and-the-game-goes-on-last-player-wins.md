---
id: 144
title: Lorcana multiplayer: a player who leaves (concede, deck-out, forfeit, clock) is removed and the game goes on; last player wins
type: feature
version: 0.5.0
status: planned
created: 2026-12-19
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
- **Passes when:** concede, forfeit and clock in a 3/4-player game remove the player and their bag entries; last player wins; timed effects of a removed player end on schedule (CR 9.2.3 Pete example)
- **Passes when:** 2-player fuzz: same winner, turns and moves on every seed as before; engine and card suites 0 new failures
- **Fails if:** any 2-player outcome changes; removed player's cards stay in play or their triggers still resolve.

## 🚶 Step-by-Step Checklist
- [ ] Step 1: 3/4-seat removal tests (fail first) -> target: submodules/lorcana/packages/lorcana/lorcana-engine/src/testing
- [ ] Step 2: Implement removal and last-player win -> target: submodules/lorcana/packages/lorcana/lorcana-engine/src/runtime-moves
- [ ] Step 3: 2-player byte-identical check (fuzz diff) and suites -> target: test box

## 📚 Sources
- Research: .roadmap/notes/coconut-2026-12-19/ (official CR 2.3.0, staff Discord rulings, community findings, card audit, probes); CHORE-126 cross-check note.
