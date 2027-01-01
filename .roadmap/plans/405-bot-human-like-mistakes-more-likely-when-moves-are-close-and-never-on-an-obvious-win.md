---
id: 405
title: Bot: human-like mistakes, more likely when moves are close and never on an obvious win
type: feature
version: 0.9.0
status: done
created: 2026-12-30
---

# Plan 405: Bot: human-like mistakes, more likely when moves are close and never on an obvious win
> Type: feature · Target: v0.9.0

## 🎯 Target Scope & Boundaries
- **Core objective:** a strategy wrapper that plays below full strength the way a person does. Each move gets a value; the bot picks among the moves with a chance that falls as the loss grows, so close calls go wrong often and blunders are rare. One strength number sets how sharp it is. Today the app moves the best line to the back 10% or 30% of the time, whatever that costs, forbids Easy to challenge and stops its turn after two actions.
- **Second part:** named habits a beginner really has, each with its own switch: forgetting the ink order (the old behaviour of plan 401), missing a Shift, questing without looking at the answer.
- **Out of scope:** the difficulty names, the lobby setting and the pace (all in the app); learning from human games. That needs game logs and is the better long-term route: chess engines trained on human games matched human moves more often than strong engines did (Maia, up to 53% against about 38 to 43%).

## 🏗️ Architectural Blueprint
- **Files to create:** `automation/strategy/human-like.ts` and its test
- **Files to modify:** `automation/types.ts` (a value per candidate summary), exports
- **Schema/interface changes:** optional value on the candidate summary; a wrapper that takes a strategy, a strength and a seeded random source
- **Downstream impact:** the app can build Easy and Medium from it instead of `withMistakes` and the turn limits

## ✅ Acceptance
- **Passes when:** the same seed gives the same game, and full strength gives exactly the wrapped bot
  > accepted: 2027-01-01 Strength 1 against the plain bot: 0.500 (standard error 0) and no wrong choice; same seed gives the same game (human-like.test.ts)
- **Passes when:** three strengths come out in order in the match runner, each step a win rate between 0.60 and 0.80
  > accepted: 2027-01-01 Strengths 1, 0.8 and 0.4: every step between 0.68 and 0.75 in all three styles, 840 games each
- **Passes when:** a winning quest is never missed at medium strength and above; prompts the game waits on are always answered
  > accepted: 2027-01-01 human-like.test.ts: a winning quest is always taken at medium strength and above, prompts are always answered
- **Passes when:** the average loss of a wrong choice, by move value, is smaller than with the app's present rule at the same win rate
  > accepted: 2027-01-01 0.76 points per wrong choice at a win rate of 0.207 against 2.06 for the app rule at 0.238; 1.35 against 1.47 at the bottom end
- **Fails if:** the wrapper reads hidden information or can stall a turn

## 🚶 Step-by-Step Checklist
- [x] Step 1: Decide where the move value comes from (a small score per move, or the board score of plan 406) and record it as a ruling -> target: this plan
  > evidence: Ruling: a small score per move (2027-01-01)
- [x] Step 2: The wrapper with a seeded random source and tests -> target: automation/strategy/human-like.ts
  > evidence: strategy/human-like.ts with a seeded random source and tests (2027-01-01)
- [x] Step 3: Beginner habits as switches -> target: automation/strategy/human-like.ts
  > evidence: Three habits as switches: inkLate, missShift, questFirst (2027-01-01)
- [x] Step 4: Match runner for three strengths; hand the settings to the app -> target: this plan, handoff
  > evidence: Matches above; settings are in the handoff note; Gate on af0d73ad2: engine suite 2258 pass, 0 fail, 1 skip; card suite 12554 pass, 0 fail; check-types of the three packages exit 0; 240 random games with real cards without a fault; fuzz 240 games with 2 seats, 96 with 3 and 96 with 4, every game with a winner. Spec and quality pass: self-review; one independent verifier (sonnet) read the whole range and its findings are fixed. (2027-01-01)

## ⚖️ Rulings

- **Ruling (2026-12-31, agent):** The value of a move is a small score per move (strategy/move-value.ts): lore gained, characters won and lost, cards put into play, in points where 3 are one lore. The board score of plan 406 was not used: it needs a copy of the game for every move, and the wrapper must stay as quick as the bot it wraps.

## 📊 Result (2027-01-01)
Commit 69012503a, `createHumanLikeStrategy` in `strategy/human-like.ts`. Measured on the code of that day; the later bot fixes (plans 251, 404, 419) change the bot it wraps, not the wrapper.

Steps between three strengths, 840 games each:

| Style | 1 against 0.8 | 0.8 against 0.4 |
|---|---|---|
| board-control | 0.732 | 0.741 |
| aggressive | 0.725 | 0.742 |
| best-deck-aware | 0.682 | 0.727 |

Against the full bot (420 games each): strength 0.85 wins 0.341, 0.7 0.207, 0.5 0.148, 0.3 0.117, 0 0.079. The app's present rule wins 0.238 at medium and 0.038 at easy.

Average loss of a wrong choice, in points (3 are one lore): 0.76 at strength 0.7 against 2.06 for the app's medium, and 1.35 at strength 0 against 1.47 for its easy.

Settings for the app: Hard 1, Medium 0.8, Easy 0.4. The app's easy is weaker than strength 0, because it may not challenge and stops after two actions.

The release review found that `inkLate` and `questFirst` mostly vanished below strength 1, because moves were misjudged after the habit had ordered them. Fixed in ce9371a62 (habits come last) and confirmed by the reviewer at strengths 1, 0.9, 0.8, 0.4 and 0. The matches above were played without habits, so they still hold.
