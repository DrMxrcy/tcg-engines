---
id: 150
title: Lorcana server adapter: N seats, forwarded match rules and N-player clocks (changes what the app imports; needs owner OK)
type: feature
version: 0.5.0
status: planned
created: 2026-12-19
---

# Plan 150: Lorcana server adapter: N seats, forwarded match rules and N-player clocks (changes what the app imports; needs owner OK)
> Type: feature · Target: v0.5.0

## 🎯 Target Scope & Boundaries
- **Core objective:** The server adapter and shared types accept 3-4 seats, forward matchRules and run one clock per player, so the app can host pods. This changes public types the app imports, so it needs the owner's explicit OK before building (ruling --by owner --approval).
- **Out of scope:** app changes; production.

## 🏗️ Architectural Blueprint
- **Files to create:** adapter tests for 3/4 seats
- **Files to modify:** submodules/lorcana/packages/lorcana/lorcana-server-adapter, shared types in submodules/lorcana/packages/lorcana/lorcana-types.
- **Schema/interface changes:** seat list and clock types widen (2 → N); additive where possible.
- **Downstream impact:** the app must adopt the new types to host pods; the 2-player path keeps working unchanged.

## ✅ Acceptance
- **Passes when:** owner approval recorded as a ruling on this item
- **Passes when:** 3/4-seat adapter tests pass; 2-player adapter tests unchanged
- **Passes when:** check-types clean for engine, cards, types, adapter
- **Fails if:** 2-player API breaks for the app.

## 🚶 Step-by-Step Checklist
- [ ] Step 1: Owner approval of the contract change -> target: ruling
- [ ] Step 2: Adapter and types for N seats -> target: submodules/lorcana/packages/lorcana/lorcana-server-adapter
- [ ] Step 3: Tests, check-types, suites -> target: test box

## 📚 Sources
- Research: .roadmap/notes/coconut-2026-12-19/ (official CR 2.3.0, staff Discord rulings, community findings, card audit, probes); CHORE-126 cross-check note.
