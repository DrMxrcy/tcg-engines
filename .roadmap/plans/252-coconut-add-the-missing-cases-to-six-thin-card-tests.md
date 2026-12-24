---
id: 252
title: Coconut: add the missing cases to six thin card tests
type: chore
version: 0.8.3
status: done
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
  > accepted: 2026-12-24 24 tests in the six files pass; each of the 7 new cases asserts lore, zone, damage or exerted state (9aabd2d98)
- **Passes when:** the card suite on fivem shows no new failures
  > accepted: 2026-12-24 fivem, ink/app 3d2f35f09: engine 1907 pass 0 fail, cards 12093 pass 0 fail, adapter 54 pass 0 fail, types 0 errors, format and lint clean
- **Fails if:** a test still passes when the ability is removed from the card.

## 🚶 Step-by-Step Checklist
- [x] Step 1: Opponent's-turn case for Darkwing Duck and Launchpad, The Madrigal Family, and Aladdin and Genie -> target: 025, 022, 023
  > evidence: 025, 022 and 023: new opponent-turn cases pass, and fail when the during-your-turn restriction is removed (2026-12-24)
- [x] Step 2: Pete - Bad Guy with a location as the challenge target -> target: 026
  > evidence: 026: the location case passes, and fails when cant-challenge is removed (2026-12-24)
- [x] Step 3: Upper limit of Ursula - Deceiver of All's +2 -> target: 005
  > evidence: 005: the cost 5 case passes, and fails when the bonus for Ursula is raised by 1 (2026-12-24)
- [x] Step 4: Judy Hopps keeps the card on top, and declines -> target: 029
  > evidence: 029: put on top and decline pass, and both fail when the trigger is broken (2026-12-24)
- [x] Step 5: Run the card suite, types and lint on fivem -> target: suites
  > evidence: fivem, ink/app 3d2f35f09: engine 1907 pass 0 fail, cards 12093 pass 0 fail, adapter 54 pass 0 fail, types 0 errors, format and lint clean (2026-12-24)

## ⚖️ Rulings

- **Ruling (2026-12-24, agent):** v0.8.3 release review: 3 of the 7 new cases fail with no abilities at all; the other 4 are negative cases (limits and opponent turns), which fail only when their own qualifier is removed, as the evidence says.
