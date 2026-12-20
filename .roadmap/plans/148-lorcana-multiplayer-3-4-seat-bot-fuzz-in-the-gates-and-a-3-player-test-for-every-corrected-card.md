---
id: 148
title: Lorcana multiplayer: 3/4-seat bot fuzz in the gates, and a 3-player test for every corrected card
type: chore
version: 0.5.0
status: planned
created: 2026-12-19
---

# Plan 148: Lorcana multiplayer: 3/4-seat bot fuzz in the gates, and a 3-player test for every corrected card
> Type: chore · Target: v0.5.0

## 🎯 Target Scope & Boundaries
- **Core objective:** The gate script runs 3- and 4-seat bot games next to the 2-player fuzz, every game ends with a winner, and every card corrected by the multiplayer items has a 3-player test.
- **Out of scope:** tuning bot strength.

## 🏗️ Architectural Blueprint
- **Files to create:** multi-seat fuzz mode for the box gate
- **Files to modify:** the box fuzz harness (run.sh, fuzz.test.ts).
- **Schema/interface changes:** none
- **Downstream impact:** none

## ✅ Acceptance
- **Passes when:** ./run.sh fuzz with 3 and 4 seats: every game ends with a winner, 0 action-limit, 0 stalls over at least 300 games each
- **Passes when:** list of corrected cards with their 3-player test files
- **Fails if:** 2-player gate changes.

## 🚶 Step-by-Step Checklist
- [ ] Step 1: Multi-seat fuzz mode -> target: test box harness
- [ ] Step 2: Coverage list and missing tests -> target: submodules/lorcana/packages/lorcana/lorcana-cards/src/cards

## 📚 Sources
- Research: .roadmap/notes/coconut-2026-12-19/ (official CR 2.3.0, staff Discord rulings, community findings, card audit, probes); CHORE-126 cross-check note.
