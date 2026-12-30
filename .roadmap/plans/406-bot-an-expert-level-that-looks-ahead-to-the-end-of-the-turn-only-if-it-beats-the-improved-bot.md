---
id: 406
title: Bot: an Expert level that looks ahead to the end of the turn, only if it beats the improved bot
type: feature
version: 0.9.0
status: planned
created: 2026-12-30
---

# Plan 406: Bot: an Expert level that looks ahead to the end of the turn, only if it beats the improved bot
> Type: feature · Target: v0.9.0

## 🎯 Target Scope & Boundaries
- **Core objective:** an opt-in strategy that tries each plausible move on a copy of the game, lets the normal bot finish the turn and the opponent's next turn, scores the board, and leaves the normal bot's move only for a clear gain. For the app's Expert level.
- **Evidence:** prototype against the bot with the ink fix of plan 401 on both sides, 100 deck pairs = 200 games per row, both seats ([research note](../notes/2026-12-30-bot-improvement-research-and-handoff.md)):
  - one deal of the hidden cards, to the end of the opponent's turn, gain of at least 3 points needed: 0.600 (standard error 0.021)
  - three deals, gain of 1.5 needed: 0.630 (0.026)
  - one deal, one more turn, gain of 3 needed: 0.645 (0.025)
  - on the 14 real tournament lists, all 105 matchups once from each seat (210 games), the first version above: 0.671 (0.025); median turn 4.2 s, slowest 75 s, 21 games at once
  - own turn only, no gain needed: 0.375 (0.027), worse
  - the first version, with no gain needed, lost too: 0.405 and 0.460
- **Main risk:** time. With 28 games running at once a median turn took 5 to 11 s and the slowest 140 to 358 s. The app gives a whole bot turn 35 s and cannot interrupt the planner.
- **Out of scope:** the search bot of plan 128; neural networks; copying weights or code from other projects (none of the projects in the 2026-12-27 ecosystem note states a licence).

## 🏗️ Architectural Blueprint
- **Files to create:** `automation/turn-lookahead.ts` and its test
- **Files to modify:** exports; reuses `determinizeLorcanaStateForActor` and `fastRollout`
- **Schema/interface changes:** a new opt-in function with a time or work limit that returns the best move found so far
- **Downstream impact:** none until the app calls it; it should run outside the app's server thread

## ✅ Acceptance
- **Passes when:** the match runner shows a win rate of at least 0.58 against the bot with plans 401 and 403, by more than 2 standard errors, on generated decks and on real lists
- **Passes when:** a work limit is always kept: a turn on an idle core stays under 10 s at the 95th percentile and never passes 20 s, crowded boards included
- **Passes when:** a test proves that changing hidden cards the seat cannot see does not change the choice
- **Passes when:** the same seed and work limit give the same move
- **Fails if:** default bot play changes, or the bot stalls or leaves a game undecided

## 🚶 Step-by-Step Checklist
- [ ] Step 1: Time one copy, one move and one played-out turn on an idle core; find where the time goes (server copy, planning, crowded boards of plan 386) -> target: this plan
- [ ] Step 2: The lookahead with a work limit and the clear-gain rule -> target: automation/turn-lookahead.ts
- [ ] Step 3: Tune the board score, the needed gain and the number of deals on one set of decks and test on another -> target: this plan
- [ ] Step 4: Fairness and repeatability tests, suites, match runner; hand to the app -> target: this plan, handoff
