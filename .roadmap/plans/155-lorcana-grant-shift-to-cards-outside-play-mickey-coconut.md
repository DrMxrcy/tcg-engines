---
id: 155
title: Lorcana: grant Shift to cards outside play (Mickey Coconut)
type: feature
version: 0.6.0
status: planned
created: 2026-12-19
---

# Plan 155: Lorcana: grant Shift to cards outside play (Mickey Coconut)
> Type: feature · Target: v0.6.0

## 🎯 Target Scope & Boundaries
- **Core objective:** An effect can give cards in hand Shift 2 as an extra option, even cards that already have Shift (staff ruling); the shift play uses the granted cost.
- **Out of scope:** none

## 🏗️ Architectural Blueprint
- **Files to create:** tests
- **Files to modify:** submodules/lorcana/packages/lorcana/lorcana-engine/src/runtime-moves (shift paths, move options).
- **Schema/interface changes:** additive.
- **Downstream impact:** app move list shows the extra Shift option.

## ✅ Acceptance
- **Passes when:** a Mickey in hand shows Shift 2 and its printed Shift; both work (tests)
- **Passes when:** bot uses it without stalling
- **Fails if:** normal Shift changes.

## 🚶 Step-by-Step Checklist
- [ ] Step 1: Tests -> target: submodules/lorcana/packages/lorcana/lorcana-engine/src
- [ ] Step 2: Grant and play path -> target: submodules/lorcana/packages/lorcana/lorcana-engine/src/runtime-moves

## 📚 Sources
- Research: .roadmap/notes/coconut-2026-12-19/ (official CR 2.3.0, staff Discord rulings, community findings, card audit, probes); CHORE-126 cross-check note.
