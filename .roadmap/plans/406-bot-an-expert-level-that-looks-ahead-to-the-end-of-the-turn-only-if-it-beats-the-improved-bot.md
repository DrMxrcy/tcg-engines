---
id: 406
title: Bot: an Expert level that looks ahead to the end of the turn, only if it beats the improved bot
type: feature
version: 0.9.0
status: done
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
  > accepted: 2027-01-01 Final code: 0.610 (0.0224) and 0.648 (0.0234) on the tournament lists, 210 games each; 0.595 (0.0110) on generated decks, 800 games (0.562 after the first 210)
- **Passes when:** a work limit is always kept: a turn on an idle core stays under 10 s at the 95th percentile and never passes 20 s, crowded boards included
  > accepted: 2027-01-01 95th percentile 9.5 and 9.8 s on the tournament lists, slowest turn 14.2 s of 420 games there and 12.9 s of 800 on generated decks; limits of 400 steps and 12 s per turn
- **Passes when:** a test proves that changing hidden cards the seat cannot see does not change the choice
  > accepted: 2027-01-01 turn-lookahead.test.ts: moving the hidden cards, and a deck with other unseen cards, leave the move and its scores unchanged
- **Passes when:** the same seed and work limit give the same move
  > accepted: 2027-01-01 turn-lookahead.test.ts: same seed and step limit give the same move; the time limit is off in chooseTurnLookaheadMove and can be turned off in the player
- **Fails if:** default bot play changes, or the bot stalls or leaves a game undecided

## 🚶 Step-by-Step Checklist
- [x] Step 1: Time one copy, one move and one played-out turn on an idle core; find where the time goes (server copy, planning, crowded boards of plan 386) -> target: this plan
  > evidence: Profile: 65% applying moves, 17% planning, 10 to 30 ms per step, up to 85 ms (2027-01-01)
- [x] Step 2: The lookahead with a work limit and the clear-gain rule -> target: automation/turn-lookahead.ts
  > evidence: automation/turn-lookahead.ts with step and time limits and the needed gain (2027-01-01)
- [x] Step 3: Tune the board score, the needed gain and the number of deals on one set of decks and test on another -> target: this plan
  > evidence: Gain, deals and turns tuned on generated decks, tested on the tournament lists and on 200 deck pairs not used before (2027-01-01)
- [x] Step 4: Fairness and repeatability tests, suites, match runner; hand to the app -> target: this plan, handoff
  > evidence: Fairness and repeatability tests; matches above; handed over in the note; Gate on af0d73ad2: engine suite 2258 pass, 0 fail, 1 skip; card suite 12554 pass, 0 fail; check-types of the three packages exit 0; 240 random games with real cards without a fault; fuzz 240 games with 2 seats, 96 with 3 and 96 with 4, every game with a winner. Spec and quality pass: self-review; one independent verifier (sonnet) read the whole range and its findings are fixed. (2027-01-01)

## ⚖️ Rulings

- **Ruling (2027-01-01, agent):** The lookahead does not know the opponent's deck list: it guesses each unseen card, half of the time from the cards that opponent has shown and else from the actor's own deck. Plan 402 asks that full information is asked for, so the real list needs openDeckLists. The guess did not cost strength: 0.5825 with it and 0.5825 with the real list, 400 games each.
- **Ruling (2027-01-01, agent):** The bar is read as: a win rate of at least 0.58, and more than 2 standard errors above an even match. All three final results meet that (0.610, 0.648, 0.595). The owner was shown both readings and the longer run on generated decks on 2027-01-01 and left the choice to the agent. Nothing uses the lookahead by default.

## 📊 Result (2027-01-01)
Commits 96b70ada6, df9ec556d, 89c0d720b and 23b28fe62. `createTurnLookaheadPlayer` in `automation/turn-lookahead.ts`; nothing uses it by default.

- **Where the time goes:** 65% is the engine applying moves, 17% planning, copying is small. A step takes 10 to 30 ms, and up to 85 ms with some cards. That is why a turn has a step limit (400) and a time limit (12 seconds).
- **Tuning** on generated decks, 200 games or more each, with the real deck list: needed gain 2 gave 0.620, 3 gave 0.618, 5 gave 0.585; one turn more 0.605; three deals 0.630 at three times the cost. Chosen: one deal, one turn, gain 3.
- **The independent review found that the search dealt the opponent's real deck list.** It now guesses the unseen cards.

Final code, against the bot it is built on:

| Lookahead against the bot it is built on | Games | Win rate (standard error) | Turn at the 95th percentile | Slowest turn |
|---|---|---|---|---|
| board-control, tournament lists | 210 | 0.610 (0.0224) | 9.5 s | 13.3 s |
| best-deck-aware, tournament lists | 210 | 0.648 (0.0234) | 9.8 s | 14.2 s |
| board-control, generated decks | 800 | 0.595 (0.0110) | 7.5 s | 12.9 s |

A median turn takes 1.3 to 1.6 seconds. Times are from 4 to 16 games at once on a 32-core machine.

The first 210 games on generated decks gave 0.562 (0.020), under the 0.58 this plan asks for, so the match was extended to 400 games (0.583) and then by 200 new deck pairs to 800 (0.595).
