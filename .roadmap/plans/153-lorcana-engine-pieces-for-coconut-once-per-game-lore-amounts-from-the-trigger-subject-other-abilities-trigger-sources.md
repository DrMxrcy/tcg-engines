---
id: 153
title: Lorcana engine pieces for Coconut: once-per-game, lore amounts from the trigger subject, "other abilities" trigger sources
type: feature
version: 0.6.0
status: planned
created: 2026-12-19
---

# Plan 153: Lorcana engine pieces for Coconut: once-per-game, lore amounts from the trigger subject, "other abilities" trigger sources
> Type: feature · Target: v0.6.0

## 🎯 Target Scope & Boundaries
- **Core objective:** Once-per-game abilities check whether they already fully resolved this game (CR 6.1.13.2, copies independent); lore amounts can read the trigger subject (Ariel); triggers can filter on "other abilities" and never retrigger themselves (Tinker Bell).
- **Out of scope:** Coconut source and data.

## 🏗️ Architectural Blueprint
- **Files to create:** engine tests per piece
- **Files to modify:** submodules/lorcana/packages/lorcana/lorcana-engine/src (trigger and duration handling), submodules/lorcana/packages/lorcana/lorcana-types (additive fields).
- **Schema/interface changes:** additive ability fields.
- **Downstream impact:** none

## ✅ Acceptance
- **Passes when:** tests for each piece with a mock card
- **Passes when:** existing once-per-turn tests unchanged; suites 0 new
- **Fails if:** once-per-turn behaviour changes.

## 🚶 Step-by-Step Checklist
- [ ] Step 1: Once-per-game -> target: submodules/lorcana/packages/lorcana/lorcana-engine/src
- [ ] Step 2: Trigger-subject amounts and other-ability source filter -> target: submodules/lorcana/packages/lorcana/lorcana-engine/src

## 📚 Sources
- Research: .roadmap/notes/coconut-2026-12-19/ (official CR 2.3.0, staff Discord rulings, community findings, card audit, probes); CHORE-126 cross-check note.
