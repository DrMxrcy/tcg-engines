---
id: 156
title: Lorcana: Coconut source per player (outside the game, untargetable, never "in play", removed when its player leaves)
type: feature
version: 0.6.0
status: done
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
  > accepted: 2026-12-21 coconut-source.test.ts 22 tests: static, triggered (incl. start/end of turn), activated abilities from the command zone; never a target, not counted in play, cannot be returned or shuffled; before 1 pass / 12 fail; verifier (sonnet) PARTIAL then fixed in e237ee01f: network/projection skip lazy command zone, no command-zone registry lookups, outside-registry statics read the Coconut, setup checks, coverage tests
- **Passes when:** its abilities stop when its player leaves (multiplayer removal)
  > accepted: 2026-12-21 coconut-source.test.ts 3-player concede: Coconut leaves with its player, others back to printed strength (player-removal.ts)
- **Passes when:** games without Coconut unchanged (fuzz)
  > accepted: 2026-12-21 no-Coconut match: no command zone in state, network normalization or projection (test); 2-player fuzz 0/200 differ from 33a7de8c3
- **Fails if:** non-Coconut games change.

## 🚶 Step-by-Step Checklist
- [x] Step 1: Tests -> target: submodules/lorcana/packages/lorcana/lorcana-engine/src
  > evidence: coconut-source.test.ts written first: before 1 pass / 12 fail (lane 156) (2026-12-21)
- [x] Step 2: Source and setup -> target: submodules/lorcana/packages/lorcana/lorcana-engine/src
  > evidence: e0b771bc2 + e237ee01f (ink/app 356a7de7c, 6378d5b6c): matchRules.coconut, lazy public command zone, Coconut as source in registries, triggers, activation, outside-registry statics, removal on leave; verifier (sonnet) PARTIAL then fixed in e237ee01f: network/projection skip lazy command zone, no command-zone registry lookups, outside-registry statics read the Coconut, setup checks, coverage tests (2026-12-21)
- [x] Step 3: Suites and fuzz -> target: test box
  > evidence: ink/app 2808ffe24 (batch c11, pushed), fivem: engine 1834 pass / 1 fail (baseline admission test), cards 11820 pass / 7 fail (all generate-legacy-card-map), check-types 0/0/0; 2-player fuzz seeds 2000-2199 0/200 differ from 33a7de8c3; 4-seat pod 200/200 winners and 3-seat 300/300 winners, GATE: PASS (2026-12-21)

## 📚 Sources
- Research: .roadmap/notes/coconut-2026-12-19/ (official CR 2.3.0, staff Discord rulings, community findings, card audit, probes); CHORE-126 cross-check note.
