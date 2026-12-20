---
id: 150
title: Lorcana server adapter: N seats, forwarded match rules and N-player clocks (changes what the app imports; needs owner OK)
type: feature
version: 0.5.0
status: done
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
  > accepted: 2026-12-19 owner approval ruling recorded 2026-12-20 (--approval)
- **Passes when:** 3/4-seat adapter tests pass; 2-player adapter tests unchanged
  > accepted: 2026-12-20 adapter 32 pass / 0 fail (24 existing + 8 new; new failed 2 pass 6 fail before) on the lane box
- **Passes when:** check-types clean for engine, cards, types, adapter
  > accepted: 2026-12-20 check-types 0 errors: adapter, lorcana-types, lorcana-engine, lorcana-cards
- **Fails if:** 2-player API breaks for the app.

## 🚶 Step-by-Step Checklist
- [x] Step 1: Owner approval of the contract change -> target: ruling
  > evidence: owner approval ruling recorded on #150 (2026-12-20) (2026-12-19)
- [x] Step 2: Adapter and types for N seats -> target: submodules/lorcana/packages/lorcana/lorcana-server-adapter
  > evidence: lorcana-server-adapter: optional playerIds (2-4 seats, resolveLorcanaSeatIds validation), matchRules forwarded, one clock per seat, timeout skip only vs a priority-holding opponent; new additive types LorcanaServerEngineCreateInput/RestoreContext, LORCANA_MAX_SEATS; no engine/types/@tcg/shared change; ink/app 51d5e3c78; lane executor; parent self-review (2026-12-20)
- [x] Step 3: Tests, check-types, suites -> target: test box
  > evidence: fivem at ink/app 863a98010 (batch: 131,149,150,162,186): engine 1688 pass / 1 fail (baseline); cards 11625 pass / 7 fail (generate-legacy-card-map, baseline); check-types types/engine/cards 0 errors; adapter suite 32/0 on lane 150 (base box lacks agnostic-simulator deps) (2026-12-20)

## 📚 Sources
- Research: .roadmap/notes/coconut-2026-12-19/ (official CR 2.3.0, staff Discord rulings, community findings, card audit, probes); CHORE-126 cross-check note.

## ⚖️ Rulings

- **Ruling (2026-12-19, owner, approval):** 2026-12-20, owner: approved the server adapter / shared types change for N seats (2 to 3-4), matchRules forwarding and N-player clocks. The app adopts it through its own pin move ("i will give a SHA ... we can change sha after everything is done"); the 2-player path must keep working unchanged.
