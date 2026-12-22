---
id: 159
title: Coconut preset (25 lore) and a 4-player Coconut bot gate
type: feature
version: 0.6.0
status: done
created: 2026-12-19
bugsFound: 208
---

# Plan 159: Coconut preset (25 lore) and a 4-player Coconut bot gate
> Type: feature · Target: v0.6.0

## 🎯 Target Scope & Boundaries
- **Core objective:** A Coconut match preset (25 lore, 3-4 seats, first player does not draw, Coconut per player) and a 4-player bot gate played to the end. Ties follow CR 1.8.4.
- **Out of scope:** none

## 🏗️ Architectural Blueprint
- **Files to create:** preset and gate
- **Files to modify:** presets, box harness.
- **Schema/interface changes:** preset id (additive).
- **Downstream impact:** app can offer Coconut.

## ✅ Acceptance
- **Passes when:** 4-player Coconut bot games end with a winner
  > accepted: 2026-12-21 FUZZ_PRESET=coconut on fivem at 28060f67d: 4 seats 200/200 games with a winner, 3 seats 100/100, 0 stalls, 0 action or turn limits, 0 crashes, 0 hard issues; all 31 Coconuts dealt, at least 34 times each
- **Passes when:** simultaneous 25 lore: active player wins (test)
  > accepted: 2026-12-21 coconut-preset.test.ts "the active player wins when one effect brings every player to 25 lore (CR 1.8.4, Q8)", green in the engine suite at 28060f67d
- **Fails if:** other presets change.

## 🚶 Step-by-Step Checklist
- [x] Step 1: Preset and tests -> target: submodules/lorcana/packages/lorcana/lorcana-engine/src
  > evidence: Preset 50a6093ae (25 lore, 3-4 seats, seeded random start, a Coconut per seat), extended with collectionCardIds in dd12f916d. fivem, ink/app 28060f67d: card suite 11936 pass / 7 fail (all generate-legacy-card-map, baseline), engine suite 1859 pass / 1 fail (match admission, baseline), adapter 49/49, check-types clean for lorcana-types, lorcana-engine, lorcana-cards (2026-12-21)
- [x] Step 2: 4-player gate -> target: test box
  > evidence: FUZZ_PRESET=coconut on fivem at 28060f67d: 4 seats 200/200 games with a winner, 3 seats 100/100, 0 stalls, 0 action or turn limits, 0 crashes, 0 hard issues; all 31 Coconuts dealt, at least 34 times each. The preset is new in the ink/audit-suite harness (2026-12-21)

## 📚 Sources
- Research: .roadmap/notes/coconut-2026-12-19/ (official CR 2.3.0, staff Discord rulings, community findings, card audit, probes); CHORE-126 cross-check note.
