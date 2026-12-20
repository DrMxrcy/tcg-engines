---
id: 151
title: Lorcana: Pod preset (Core/Infinity decks, 20 lore, 3-4 seats, random first player) and a 4-player bot gate
type: feature
version: 0.5.0
status: done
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
  > accepted: 2026-12-20 FUZZ_SEATS=4 FUZZ_PRESET=pod, 200 games: winner 200, action-limit 0, stalls 0 (GATE: PASS) on ink/app 8c5b8723d content; 3 seats 300/300
- **Passes when:** simultaneous 20 lore: active player wins (test, CR 1.8.4)
  > accepted: 2026-12-20 pod-preset.test.ts tie tests: all four at 20, active player three wins; next in turn order wins when active is below 20; conceded player skipped
- **Fails if:** existing presets change.

## 🚶 Step-by-Step Checklist
- [x] Step 1: Preset and tie test -> target: submodules/lorcana/packages/lorcana/lorcana-engine/src
  > evidence: LORCANA_POD_PRESET (core-constructed/infinity, 20 lore, 3-4 seats, seeded random starting player, CR 2.2.1.1) + adapter preset "pod" (additive); tie tests CR 1.8.4 (all at 20: active wins; removed skipped); before: Cannot find module './pod-preset' (0 pass 1 fail); after pod-preset.test.ts 6 pass, adapter 37 pass; 2-player seeds 2000-2199 identical; lane executor; parent self-review (no rules or resolver change, exports only); fivem at ink/app 8c5b8723d: engine 1744 pass / 1 fail (baseline); cards 11815 pass / 7 fail (generate-legacy-card-map, baseline); check-types engine/cards/adapter 0 errors; adapter 37 pass / 0 fail (lane) (2026-12-20)
- [x] Step 2: 4-player gate -> target: test box
  > evidence: audit-suite ink/audit-suite 5bb52fe00 (FUZZ_PRESET=pod); fivem 4-seat pod 200 games winner 200, action-limit 0, stalls 0, GATE: PASS; 3-seat 300 games GATE: PASS; first lane run 197/200 failed only on BUG-197 (fixed before merge) (2026-12-20)

## 📚 Sources
- Research: .roadmap/notes/coconut-2026-12-19/ (official CR 2.3.0, staff Discord rulings, community findings, card audit, probes); CHORE-126 cross-check note.
