---
id: 118
title: Lorcana: game telemetry records which card removed which (banish, challenge, forced discard)
type: feature
version: 0.4.0
status: planned
created: 2026-12-19
---

# Plan 118: Lorcana: game telemetry records which card removed which (banish, challenge, forced discard)
> Type: feature · Target: v0.4.0

## 🎯 Target Scope & Boundaries
- **Core objective:** App ask 2: per game, a list of removal records `{ kind: "banish" | "challenge" | "discard", actorDefinitionId, actorOwner, targetDefinitionId, targetOwner, turn }`, so the app can say "their X removed your Y in N% of games" (#1430). Domain events already carry sources in places (`types/domain-events.ts:113` `sourceId`, `:150`, `:317` `sourceCardId`); first map which banish, challenge and discard paths publish a source and which do not (damage-from-effect banishes resolve at the game state check, so the source must be carried from the damage).
- **Out of scope:** changes the app does not need; any public type change beyond additive fields or exports (ask the owner first).

## 🏗️ Architectural Blueprint
- **Files to modify:** submodules/lorcana/packages/lorcana/lorcana-engine/src/automation/game-telemetry.ts and its test; event publishing in submodules/lorcana/packages/lorcana/lorcana-engine/src only where a source is missing
- **Schema/interface changes:** additive only.
- **Downstream impact:** the app reads it through its wrappers in `src/lib/engine/tcg/` after a pin move under its RULES.md.

## ✅ Acceptance
- **Passes when:** seeded tests cover a challenge banish, an effect banish (direct and via damage at the game state check), and a forced discard, each with the right actor and target definitions and owners
- **Passes when:** a removal with no card source (game rule, cost paid by the player) is recorded with a null actor, never a guessed one
- **Passes when:** events consumed by the app keep their current shape (additive fields only)
- **Passes when:** focused tests and `check-types` are green on the test box, and the card and engine suites show no new failure against the baseline.
- **Fails if:** a seeded game plays differently with the change than without it (telemetry and exports only read), except where this plan says so.

## 🚶 Step-by-Step Checklist
- [ ] Step 1: Map which banish, challenge and discard paths publish a source card; write the gaps into this plan -> target: submodules/lorcana/packages/lorcana/lorcana-engine/src
- [ ] Step 2: Tests for the removal records on seeded games -> target: submodules/lorcana/packages/lorcana/lorcana-engine/src/automation/game-telemetry.test.ts
- [ ] Step 3: Implement the records, adding a source to events only where missing -> target: submodules/lorcana/packages/lorcana/lorcana-engine/src/automation/game-telemetry.ts
- [ ] Step 4: Suites against the baseline; hand the SHA to the app -> target: test box

## 📚 Sources
- App handoff 2026-12-19: /Users/jp/Desktop/Dev/handoff-2026-12-12-v115/ai-audit-2026-12-19/engine-handoff.md (app plans #1403, #1429, #1430, #1432, #1435). Constraints from the app: additive, backward-compatible exports only; deterministic under a seed; no network or model calls; every ask ships with a test; report each commit SHA and the asks it covers.
