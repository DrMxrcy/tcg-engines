---
id: 159
title: Coconut preset (25 lore) and a 4-player Coconut bot gate
type: feature
version: 0.6.0
status: planned
created: 2026-12-19
---

# Plan 159: Coconut preset (25 lore) and a 4-player Coconut bot gate
> Type: feature · Target: v0.6.0

## 🎯 Target Scope & Boundaries
- **Core objective:** A Coconut match preset (25 lore, 3-4 seats, first player does not draw, Coconut per player) and a 4-player bot gate played to the end. Ties follow CR 1.8.4.
- **Out of scope:** none

## 🏗️ Architectural Blueprint
- **Files to create:** preset and gate
- **Files to modify:** presets, box harness.
- **Schema/interface changes:** preset id (additive).
- **Downstream impact:** app can offer Coconut.

## ✅ Acceptance
- **Passes when:** 4-player Coconut bot games end with a winner
- **Passes when:** simultaneous 25 lore: active player wins (test)
- **Fails if:** other presets change.

## 🚶 Step-by-Step Checklist
- [ ] Step 1: Preset and tests -> target: submodules/lorcana/packages/lorcana/lorcana-engine/src
- [ ] Step 2: 4-player gate -> target: test box

## 📚 Sources
- Research: .roadmap/notes/coconut-2026-12-19/ (official CR 2.3.0, staff Discord rulings, community findings, card audit, probes); CHORE-126 cross-check note.
