---
id: 120
title: Lorcana: export the bot's per-card role tags
type: feature
version: 0.4.0
status: planned
created: 2026-12-19
---

# Plan 120: Lorcana: export the bot's per-card role tags
> Type: feature · Target: v0.4.0

## 🎯 Target Scope & Boundaries
- **Core objective:** App ask 4 (low priority): role tags live in `deck-profile.ts:1088-1165` but are not exported from `src/index.ts`. Export a read-only lookup `getAutomatedActionCardRoles(definitionId)`. "evasive" is matched on card text (`:1101`); replace it with a check of the card's Evasive keyword ability so a gained or printed keyword is read from abilities, not text.
- **Out of scope:** changes the app does not need; any public type change beyond additive fields or exports (ask the owner first).

## 🏗️ Architectural Blueprint
- **Files to modify:** submodules/lorcana/packages/lorcana/lorcana-engine/src/automation/deck-profile.ts, submodules/lorcana/packages/lorcana/lorcana-engine/src/automation/index.ts, submodules/lorcana/packages/lorcana/lorcana-engine/src/index.ts, a test
- **Schema/interface changes:** additive only.
- **Downstream impact:** the app reads it through its wrappers in `src/lib/engine/tcg/` after a pin move under its RULES.md.

## ✅ Acceptance
- **Passes when:** the lookup returns the same tags the bot uses for a sample of cards in each role
- **Passes when:** evasiveThreat comes from the Evasive ability, with a test on a card whose text mentions Evasive without having it (a card that grants Evasive to others)
- **Passes when:** bot decisions on a seeded fuzz run are unchanged except where the evasive change moves a tag, and those cards are listed in the evidence
- **Passes when:** focused tests and `check-types` are green on the test box, and the card and engine suites show no new failure against the baseline.
- **Fails if:** a seeded game plays differently with the change than without it (telemetry and exports only read), except where this plan says so.

## 🚶 Step-by-Step Checklist
- [ ] Step 1: Tests for the lookup and the ability-based evasive tag -> target: submodules/lorcana/packages/lorcana/lorcana-engine/src/automation
- [ ] Step 2: Implement and export -> target: submodules/lorcana/packages/lorcana/lorcana-engine/src/automation/deck-profile.ts
- [ ] Step 3: Suites and a seeded fuzz comparison against the baseline -> target: test box

## 📚 Sources
- App handoff 2026-12-19: /Users/jp/Desktop/Dev/handoff-2026-12-12-v115/ai-audit-2026-12-19/engine-handoff.md (app plans #1403, #1429, #1430, #1432, #1435). Constraints from the app: additive, backward-compatible exports only; deterministic under a seed; no network or model calls; every ask ships with a test; report each commit SHA and the asks it covers.
