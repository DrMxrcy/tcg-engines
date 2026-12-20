---
id: 148
title: Lorcana multiplayer: 3/4-seat bot fuzz in the gates, and a 3-player test for every corrected card
type: chore
version: 0.5.0
status: done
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
  > accepted: 2026-12-20 3 seats 300/300 winners, 4 seats 300/300 winners, 0 action-limit, 0 stalls (after BUG-197)
- **Passes when:** list of corrected cards with their 3-player test files
  > accepted: 2026-12-20 .roadmap/notes/2026-12-20-multiplayer-coverage.md: 120 corrected card files with their 3-player test files
- **Fails if:** 2-player gate changes.

## 🚶 Step-by-Step Checklist
- [x] Step 1: Multi-seat fuzz mode -> target: test box harness
  > evidence: ink/audit-suite 0cc8936c5 (pushed ok): FUZZ_SEATS=2|3|4 in harness/fuzz.test.ts + report.ts seats mode + run.sh; 2-player records identical 200/200 (seeds 2000-2199); first run found BUG-197 (5 action-limit games), fixed; after: fuzz-seats 300 games seats 3: winner 300, action-limit 0, stalls 0; seats 4: winner 300, action-limit 0, stalls 0 (GATE: PASS); ink/app 100beea40 (2026-12-20)
- [x] Step 2: Coverage list and missing tests -> target: submodules/lorcana/packages/lorcana/lorcana-cards/src/cards
  > evidence: coverage list .roadmap/notes/2026-12-20-multiplayer-coverage.md (120 corrected card files with 3-player test files; 8 reprints identical to base prints); missing Jasper - Common Crook and HeiHei - Not-So-Tricky Chicken tests added (before 2 fail with next-turn, after 4 pass); fivem at ink/app 100beea40 (batch: 197, 148 coverage tests): engine 1738 pass / 1 fail (baseline); cards 11815 pass / 7 fail (generate-legacy-card-map, baseline); check-types 0 errors (2026-12-20)

## 📚 Sources
- Research: .roadmap/notes/coconut-2026-12-19/ (official CR 2.3.0, staff Discord rulings, community findings, card audit, probes); CHORE-126 cross-check note.
