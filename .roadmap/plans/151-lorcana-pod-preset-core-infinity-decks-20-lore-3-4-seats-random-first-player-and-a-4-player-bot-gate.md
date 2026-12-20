---
id: 151
title: Lorcana: Pod preset (Core/Infinity decks, 20 lore, 3-4 seats, random first player) and a 4-player bot gate
type: feature
version: 0.5.0
status: planned
created: 2026-12-19
---

# Plan 151: Lorcana: Pod preset (Core/Infinity decks, 20 lore, 3-4 seats, random first player) and a 4-player bot gate
> Type: feature · Target: v0.5.0

## 🎯 Target Scope & Boundaries
- **Core objective:** A match preset for pods: normal Core or Infinity deck rules, 20 lore, 3-4 seats, random first player; a 4-player bot game played to the end is part of the gate. Lore ties follow CR 1.8.4 (results in turn order from the active player, so the active player wins).
- **Out of scope:** Coconut rules.

## 🏗️ Architectural Blueprint
- **Files to create:** pod preset and its test
- **Files to modify:** match presets in the engine/adapter.
- **Schema/interface changes:** new preset id (additive).
- **Downstream impact:** the app can offer pods.

## ✅ Acceptance
- **Passes when:** 4-player bot pod games end with a winner (gate)
- **Passes when:** simultaneous 20 lore: active player wins (test, CR 1.8.4)
- **Fails if:** existing presets change.

## 🚶 Step-by-Step Checklist
- [ ] Step 1: Preset and tie test -> target: submodules/lorcana/packages/lorcana/lorcana-engine/src
- [ ] Step 2: 4-player gate -> target: test box

## 📚 Sources
- Research: .roadmap/notes/coconut-2026-12-19/ (official CR 2.3.0, staff Discord rulings, community findings, card audit, probes); CHORE-126 cross-check note.
