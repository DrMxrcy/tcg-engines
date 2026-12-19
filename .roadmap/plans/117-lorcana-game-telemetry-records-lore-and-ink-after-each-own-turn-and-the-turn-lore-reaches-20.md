---
id: 117
title: Lorcana: game telemetry records lore and ink after each own turn and the turn lore reaches 20
type: feature
version: 0.4.0
status: planned
created: 2026-12-19
---

# Plan 117: Lorcana: game telemetry records lore and ink after each own turn and the turn lore reaches 20
> Type: feature · Target: v0.4.0

## 🎯 Target Scope & Boundaries
- **Core objective:** Today `game-telemetry.ts` records only `turn4Lore`, `finalLore`, `inkStallTurns` and `ownTurns` per player. Add to `HeadlessPlayerTelemetry`: `lorePerOwnTurn: number[]` and `inkPerOwnTurn: number[]` (value right after each own turn ends, same rule as `turn4Lore`), and `loreGoalTurn: number | null` (the game turn lore first reaches the lore goal, which is 20 unless match rules change it). Keep `turn4Lore` as is. Also add `decidedTurn: number | null` on the game summary: the last game turn on which the eventual loser led or tied on lore (after that turn), null if they never did or there is no winner (app handoff 2 ask 5, for game review and matchup reasons). App ask 1, feeds "how this deck wins by turn" (#1429) and the matchup clock.
- **Out of scope:** changes the app does not need; any public type change beyond additive fields or exports (ask the owner first).

## 🏗️ Architectural Blueprint
- **Files to modify:** submodules/lorcana/packages/lorcana/lorcana-engine/src/automation/game-telemetry.ts, submodules/lorcana/packages/lorcana/lorcana-engine/src/automation/game-telemetry.test.ts, submodules/lorcana/packages/lorcana/lorcana-engine/src/index.ts (types only if new ones are exported)
- **Schema/interface changes:** additive only.
- **Downstream impact:** the app reads it through its wrappers in `src/lib/engine/tcg/` after a pin move under its RULES.md.

## ✅ Acceptance
- **Passes when:** a seeded headless game yields per-turn lore and ink arrays whose length equals the ended own turns and whose last lore value matches the state after that turn
- **Passes when:** `loreGoalTurn` is the first turn lore reaches the goal, including when it is reached mid-turn, and null when never reached; a Pack Rush lore goal (FEAT-18) is respected
- **Passes when:** `decidedTurn` is null when the loser never led or tied, and is the last such turn after a lead change (a test covers both, plus a drawn or unfinished game)
- **Passes when:** existing telemetry fields and tests are unchanged, and the same seed gives the same summary twice
- **Passes when:** focused tests and `check-types` are green on the test box, and the card and engine suites show no new failure against the baseline.
- **Fails if:** a seeded game plays differently with the change than without it (telemetry and exports only read), except where this plan says so.

## 🚶 Step-by-Step Checklist
- [ ] Step 1: Test: per-turn lore and ink arrays, the lore-goal turn and the decided turn on seeded games -> target: submodules/lorcana/packages/lorcana/lorcana-engine/src/automation/game-telemetry.test.ts
- [ ] Step 2: Implement the fields in the collector -> target: submodules/lorcana/packages/lorcana/lorcana-engine/src/automation/game-telemetry.ts
- [ ] Step 3: Suites against the baseline; hand the SHA to the app -> target: test box

## 📚 Sources
- App handoff 2026-12-19: /Users/jp/Desktop/Dev/handoff-2026-12-12-v115/ai-audit-2026-12-19/engine-handoff.md (app plans #1403, #1429, #1430, #1432, #1435). Handoff 2: /Users/jp/Desktop/Dev/handoff-2026-12-12-v115/ai-audit-2026-12-19/engine-handoff-2.md ask 5 (decided turn). Constraints from the app: additive, backward-compatible exports only; deterministic under a seed; no network or model calls; every ask ships with a test; report each commit SHA and the asks it covers.
