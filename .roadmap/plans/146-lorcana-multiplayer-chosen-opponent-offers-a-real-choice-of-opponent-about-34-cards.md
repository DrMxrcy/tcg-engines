---
id: 146
title: Lorcana multiplayer: "chosen opponent" offers a real choice of opponent (about 34 cards)
type: feature
version: 0.5.0
status: planned
created: 2026-12-19
---

# Plan 146: Lorcana multiplayer: "chosen opponent" offers a real choice of opponent (about 34 cards)
> Type: feature · Target: v0.5.0

## 🎯 Target Scope & Boundaries
- **Core objective:** A "chosen opponent" effect asks its controller to choose among the remaining opponents when it resolves (CR 6.1.3, 1.3.5.2) instead of taking the first other seat. New selector plus conversion of the 34 cards in group G1 of the Coconut card audit.
- **Out of scope:** each-opponent effects; bot strategy beyond picking a legal opponent.

## 🏗️ Architectural Blueprint
- **Files to create:** chosen-opponent selector and tests
- **Files to modify:** submodules/lorcana/packages/lorcana/lorcana-engine/src/targeting, submodules/lorcana/packages/lorcana/lorcana-types (target type), the G1 card files.
- **Schema/interface changes:** new target type in lorcana-types (additive).
- **Downstream impact:** app gets a player-choice prompt in 3+ player games; 2-player auto-picks the only opponent as today.

## ✅ Acceptance
- **Passes when:** each G1 card offers every remaining opponent in a 3-player test and applies the effect to the chosen one
- **Passes when:** the bot picks a legal opponent without stalling
- **Passes when:** 2-player: no new prompt, identical fuzz; suites 0 new
- **Fails if:** 2-player gains a prompt; check-types breaks for the app's imports.

## 🚶 Step-by-Step Checklist
- [ ] Step 1: Selector and type, with engine tests -> target: submodules/lorcana/packages/lorcana/lorcana-engine/src/targeting
- [ ] Step 2: Convert the 34 cards with 3-player tests -> target: submodules/lorcana/packages/lorcana/lorcana-cards/src/cards
- [ ] Step 3: Bot choice, suites, fuzz -> target: test box

## 📚 Sources
- Research: .roadmap/notes/coconut-2026-12-19/ (official CR 2.3.0, staff Discord rulings, community findings, card audit, probes); CHORE-126 cross-check note.
