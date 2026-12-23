---
id: 252
title: Coconut: add the missing cases to six thin card tests
type: chore
version: 0.8.3
status: planned
created: 2026-12-23
---

# Plan 252: Coconut: add the missing cases to six thin card tests
> Type: chore · Target: v0.8.3

## 🎯 Target Scope & Boundaries
- **Core objective:** Cover the cases listed in .roadmap/notes/2026-12-22-tighten-thin-coconut-card-tests.md. The cards behaved correctly when probed; only the tests are thin.
- **Out of scope:** Card changes. A failing case becomes its own bug.

## 🏗️ Architectural Blueprint
- **Files to create:** none
- **Files to modify:** test files 005, 022, 023, 025, 026 and 029 in lorcana-cards/src/cards/coconut/
- **Schema/interface changes:** none
- **Downstream impact:** none

## ✅ Acceptance
- **Passes when:** every case below has a test with an assertion on the game result
- **Passes when:** the card suite on fivem shows no new failures
- **Fails if:** a test still passes when the ability is removed from the card.

## 🚶 Step-by-Step Checklist
- [ ] Step 1: Opponent's-turn case for Darkwing Duck and Launchpad, The Madrigal Family, and Aladdin and Genie -> target: 025, 022, 023
- [ ] Step 2: Pete - Bad Guy with a location as the challenge target -> target: 026
- [ ] Step 3: Upper limit of Ursula - Deceiver of All's +2 -> target: 005
- [ ] Step 4: Judy Hopps keeps the card on top, and declines -> target: 029
- [ ] Step 5: Run the card suite, types and lint on fivem -> target: suites
