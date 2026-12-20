---
id: 147
title: Lorcana multiplayer: opponent conditions and amounts (any / each / sum), "that player" and "their next turn" with N players
type: feature
version: 0.5.0
status: done
created: 2026-12-19
bugsFound: 201
---

# Plan 147: Lorcana multiplayer: opponent conditions and amounts (any / each / sum), "that player" and "their next turn" with N players
> Type: feature · Target: v0.5.0

## 🎯 Target Scope & Boundaries
- **Core objective:** Conditions and counts that read "an opponent has more ..." or "each opponent" use the right quantifier over all opponents (19 cards, audit group G3, plus Mickey Mouse - Snowboard Ace); "that player" maps to the right seat (10 cards); "their next turn" durations end on that player's next turn with N players.
- **Out of scope:** new card support.

## 🏗️ Architectural Blueprint
- **Files to create:** none
- **Files to modify:** submodules/lorcana/packages/lorcana/lorcana-engine/src/rules/condition-evaluator.ts and duration handling; card files in G3.
- **Schema/interface changes:** possibly an any/each/sum flag on opponent conditions (additive).
- **Downstream impact:** none for 2 players.

## ✅ Acceptance
- **Passes when:** 3-player tests for each listed card show the condition reads all opponents with the printed quantifier
  > accepted: 2026-12-20 every listed card has a 3-player test reading all opponents with its printed quantifier; 33 + 49 + 37 tests pass
- **Passes when:** "their next turn" ends on the right player's turn in a 4-player test
  > accepted: 2026-12-20 their-next-turn-four-player.test.ts and for-each-opponent-windows-four-player.test.ts pass
- **Passes when:** 2-player fuzz identical; suites 0 new
  > accepted: 2026-12-20 2-player fuzz seeds 2000-2199 identical after each round (200/200); fivem at ink/app b4f940860 (147 round 3): 1738 pass / 1 fail engine; cards 11809 pass / 7 fail (generate-legacy-card-map, baseline); check-types 0 errors
- **Fails if:** 2-player results change.

## 🚶 Step-by-Step Checklist
- [x] Step 1: Tests for the 30 cards and the duration -> target: submodules/lorcana/packages/lorcana/lorcana-cards/src/cards
  > evidence: 3-player tests for the listed cards (18 G3 + Peter Pan, Goliath x2, Prince John's Mirror, Mickey Snowboard Ace + 8 G4 "that player" cards) and 4-player their-next-turn tests: before 18 pass 19 fail (round 1), 29/4 (round 2), 1/9 (round 3); ink/app b4f940860 (2026-12-20)
- [x] Step 2: Implement quantifiers, mappings, duration -> target: submodules/lorcana/packages/lorcana/lorcana-engine/src/rules
  > evidence: opponents any/each/active quantifiers on conditions (explicit per card), removed players skipped in conditions and amounts, their-next-turn by seat distance with 3+ seats, Peter Pan per-opponent static check, event snapshot through choice/optional choosers (CHALLENGING_PLAYER, CARD_OWNER, CURRENT_TURN); lane executor (3 rounds); verifier (sonnet) CONFIRMED x2, PARTIAL (fuzz not rerun by reviewer; lane 200 seeds identical) (2026-12-20)
- [x] Step 3: Suites and fuzz -> target: test box
  > evidence: 2-player fuzz 200 seeds identical per round; fivem at ink/app b4f940860 (147 round 3): 1738 pass / 1 fail engine; cards 11809 pass / 7 fail (generate-legacy-card-map, baseline); check-types 0 errors (2026-12-20)

## 📚 Sources
- Research: .roadmap/notes/coconut-2026-12-19/ (official CR 2.3.0, staff Discord rulings, community findings, card audit, probes); CHORE-126 cross-check note.
