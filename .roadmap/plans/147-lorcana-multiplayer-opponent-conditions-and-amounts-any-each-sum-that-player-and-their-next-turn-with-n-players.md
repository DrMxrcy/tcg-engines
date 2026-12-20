---
id: 147
title: Lorcana multiplayer: opponent conditions and amounts (any / each / sum), "that player" and "their next turn" with N players
type: feature
version: 0.5.0
status: planned
created: 2026-12-19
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
- **Passes when:** "their next turn" ends on the right player's turn in a 4-player test
- **Passes when:** 2-player fuzz identical; suites 0 new
- **Fails if:** 2-player results change.

## 🚶 Step-by-Step Checklist
- [ ] Step 1: Tests for the 30 cards and the duration -> target: submodules/lorcana/packages/lorcana/lorcana-cards/src/cards
- [ ] Step 2: Implement quantifiers, mappings, duration -> target: submodules/lorcana/packages/lorcana/lorcana-engine/src/rules
- [ ] Step 3: Suites and fuzz -> target: test box

## 📚 Sources
- Research: .roadmap/notes/coconut-2026-12-19/ (official CR 2.3.0, staff Discord rulings, community findings, card audit, probes); CHORE-126 cross-check note.
