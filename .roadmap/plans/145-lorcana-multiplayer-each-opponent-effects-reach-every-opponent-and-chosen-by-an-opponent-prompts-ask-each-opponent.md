---
id: 145
title: Lorcana multiplayer: "each opponent" effects reach every opponent, and "chosen by an opponent" prompts ask each opponent
type: feature
version: 0.5.0
status: planned
created: 2026-12-19
---

# Plan 145: Lorcana multiplayer: "each opponent" effects reach every opponent, and "chosen by an opponent" prompts ask each opponent
> Type: feature · Target: v0.5.0

## 🎯 Target Scope & Boundaries
- **Core objective:** About 28 cards whose "each opponent" effects today hit only the first other seat use the existing each-opponent selector, and 14 "chosen by an opponent" prompts are asked of each opponent in turn order (CR 1.3.5.2, 6.7.6). Covers BUG-131 (3-player each-opponent discard).
- **Out of scope:** "chosen opponent" (separate item); 2-player behaviour.

## 🏗️ Architectural Blueprint
- **Files to create:** none
- **Files to modify:** card files in group G2 of .roadmap/notes/coconut-2026-12-19/coconut-card-audit.md; submodules/lorcana/packages/lorcana/lorcana-engine/src/targeting/runtime/target-resolver.ts if the selector needs per-opponent prompts.
- **Schema/interface changes:** none expected
- **Downstream impact:** app sees one prompt per opponent.

## ✅ Acceptance
- **Passes when:** every card in the audit's each-opponent group affects all opponents in a 3-player test
- **Passes when:** "chosen by an opponent" prompts go to each opponent, active-player-first order
- **Passes when:** BUG-131 repro passes; suites 0 new; 2-player fuzz identical
- **Fails if:** 2-player results change; a card outside the list changes.

## 🚶 Step-by-Step Checklist
- [ ] Step 1: List the cards (from the audit) and write 3-player tests -> target: submodules/lorcana/packages/lorcana/lorcana-cards/src/cards
- [ ] Step 2: Remap selectors and prompts -> target: submodules/lorcana/packages/lorcana/lorcana-cards/src/cards
- [ ] Step 3: Suites and 2-player fuzz diff -> target: test box

## 📚 Sources
- Research: .roadmap/notes/coconut-2026-12-19/ (official CR 2.3.0, staff Discord rulings, community findings, card audit, probes); CHORE-126 cross-check note.
