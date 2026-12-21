---
id: 155
title: Lorcana: grant Shift to cards outside play (Mickey Coconut)
type: feature
version: 0.6.0
status: done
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
  > accepted: 2026-12-21 granted-shift.test.ts 9 tests: Mickey shows printed Shift and granted Shift 2, both play; before 2 pass / 5 fail; verifier (sonnet) CONFIRMED; two test gaps (same-player name filter, cost reducer) closed in 1176f1bc1
- **Passes when:** bot uses it without stalling
  > accepted: 2026-12-21 granted-shift.test.ts bot test: only shift candidate grantedShift:true, turn ends within 20 successful actions
- **Fails if:** normal Shift changes.

## 🚶 Step-by-Step Checklist
- [x] Step 1: Tests -> target: submodules/lorcana/packages/lorcana/lorcana-engine/src
  > evidence: granted-shift.test.ts written first: before 2 pass / 5 fail (lane 155) (2026-12-21)
- [x] Step 2: Grant and play path -> target: submodules/lorcana/packages/lorcana/lorcana-engine/src/runtime-moves
  > evidence: fdb4535d6 + 1176f1bc1 (ink/app 0e3920c17, 57889796b): gain-shift static, playCard grantedShift, getMoveOptions and planner options; printed Shift unchanged without the flag; verifier (sonnet) CONFIRMED; two test gaps (same-player name filter, cost reducer) closed in 1176f1bc1; ink/app 2808ffe24 (batch c11, pushed), fivem: engine 1834 pass / 1 fail (baseline admission test), cards 11820 pass / 7 fail (all generate-legacy-card-map), check-types 0/0/0; 2-player fuzz seeds 2000-2199 0/200 differ from 33a7de8c3; 4-seat pod 200/200 winners and 3-seat 300/300 winners, GATE: PASS (2026-12-21)

## 📚 Sources
- Research: .roadmap/notes/coconut-2026-12-19/ (official CR 2.3.0, staff Discord rulings, community findings, card audit, probes); CHORE-126 cross-check note.
