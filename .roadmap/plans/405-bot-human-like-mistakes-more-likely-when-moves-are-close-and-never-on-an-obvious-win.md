---
id: 405
title: Bot: human-like mistakes, more likely when moves are close and never on an obvious win
type: feature
version: 0.9.0
status: planned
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
- **Passes when:** three strengths come out in order in the match runner, each step a win rate between 0.60 and 0.80
- **Passes when:** a winning quest is never missed at medium strength and above; prompts the game waits on are always answered
- **Passes when:** the average loss of a wrong choice, by move value, is smaller than with the app's present rule at the same win rate
- **Fails if:** the wrapper reads hidden information or can stall a turn

## 🚶 Step-by-Step Checklist
- [ ] Step 1: Decide where the move value comes from (a small score per move, or the board score of plan 406) and record it as a ruling -> target: this plan
- [ ] Step 2: The wrapper with a seeded random source and tests -> target: automation/strategy/human-like.ts
- [ ] Step 3: Beginner habits as switches -> target: automation/strategy/human-like.ts
- [ ] Step 4: Match runner for three strengths; hand the settings to the app -> target: this plan, handoff

## ⚖️ Rulings

- **Ruling (2026-12-31, agent):** The value of a move is a small score per move (strategy/move-value.ts): lore gained, characters won and lost, cards put into play, in points where 3 are one lore. The board score of plan 406 was not used: it needs a copy of the game for every move, and the wrapper must stay as quick as the bot it wraps.
