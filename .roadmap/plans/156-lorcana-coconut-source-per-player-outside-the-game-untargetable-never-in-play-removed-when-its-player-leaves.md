---
id: 156
title: Lorcana: Coconut source per player (outside the game, untargetable, never "in play", removed when its player leaves)
type: feature
version: 0.6.0
status: planned
created: 2026-12-19
---

# Plan 156: Lorcana: Coconut source per player (outside the game, untargetable, never "in play", removed when its player leaves)
> Type: feature · Target: v0.6.0

## 🎯 Target Scope & Boundaries
- **Core objective:** Each player may have one Coconut, set via matchRules.coconut at setup. Its abilities are always on, usable whenever they normally could be, never targeted or counted as in play, and removed when its player leaves (staff rulings; CR 9.2.3).
- **Out of scope:** card data.

## 🏗️ Architectural Blueprint
- **Files to create:** coconut source module and tests
- **Files to modify:** submodules/lorcana/packages/lorcana/lorcana-engine/src (static/trigger registries read the source), match setup.
- **Schema/interface changes:** matchRules.coconut (additive).
- **Downstream impact:** app passes the chosen Coconut at setup.

## ✅ Acceptance
- **Passes when:** a mock Coconut's static, triggered and activated abilities work; it is never a legal target and never counts as a card in play
- **Passes when:** its abilities stop when its player leaves (multiplayer removal)
- **Passes when:** games without Coconut unchanged (fuzz)
- **Fails if:** non-Coconut games change.

## 🚶 Step-by-Step Checklist
- [ ] Step 1: Tests -> target: submodules/lorcana/packages/lorcana/lorcana-engine/src
- [ ] Step 2: Source and setup -> target: submodules/lorcana/packages/lorcana/lorcana-engine/src
- [ ] Step 3: Suites and fuzz -> target: test box

## 📚 Sources
- Research: .roadmap/notes/coconut-2026-12-19/ (official CR 2.3.0, staff Discord rulings, community findings, card audit, probes); CHORE-126 cross-check note.
