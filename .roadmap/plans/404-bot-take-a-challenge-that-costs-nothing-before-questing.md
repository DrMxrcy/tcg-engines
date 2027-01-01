---
id: 404
title: Bot: take a challenge that costs nothing before questing
type: feature
version: 0.9.0
status: done
created: 2026-12-30
---

# Plan 404: Bot: take a challenge that costs nothing before questing
> Type: feature · Target: v0.9.0

## 🎯 Target Scope & Boundaries
- **Core objective:** when a challenge banishes the defender and the attacker survives, the bot weighs it against questing with the same character instead of nearly always questing. Taking every such challenge before questing won 0.527 (standard error 0.010, 800 games). On top of the ink fix the extra gain was small: 0.669 against 0.655, within the error.
- **Out of scope:** trades where the attacker is lost; holding characters back from questing. A simple "keep weak characters home" rule lost clearly (0.430) and must not be added without a new measurement.

- **On real decks the gain was not confirmed** (14 tournament lists, 840 games each): 0.496 (0.009) alone, 0.518 (0.009) on top of the ink fix. Do step 1 with more games first and expect to close this item.

## 🏗️ Architectural Blueprint
- **Files to create:** none
- **Files to modify:** `automation/strategy/families/challenge.ts` (`shouldPrioritizeChallenge`)
- **Schema/interface changes:** none
- **Downstream impact:** bot play and simulation labels in the app after a pin move

## ✅ Acceptance
- **Passes when:** test positions for a free trade worth taking and for a quest that is better both choose the right move
  > accepted: 2027-01-01 free-challenge.test.ts: 15 tests for both choices, 3 of them fail on the old code; Cheshire Cat in bot-own-cards.test.ts
- **Passes when:** with plan 401 already in, the match runner shows a win rate above 0.50 by more than 2 standard errors; close the item without a change if it does not
  > accepted: 2027-01-01 Tournament lists, 1,680 games each: 0.540 (0.0072), 0.617 (0.0118), 0.541 (0.0066), all above 0.50 by more than 2 standard errors
- **Fails if:** a winning quest is delayed, or games end undecided

## 🚶 Step-by-Step Checklist
- [x] Step 1: Measure the simple rule on top of plan 401 -> target: this plan
  > evidence: Simple rule: 0.519 (0.0062) and 0.587 (0.0116) (2027-01-01)
- [x] Step 2: Tune by lore given up against lore removed, or close the item -> target: families/challenge.ts
  > evidence: Tuned to 1 point per lore on generated decks, tested on the tournament lists (2027-01-01)
- [x] Step 3: Suites and match runner -> target: this plan
  > evidence: Gate on af0d73ad2: engine suite 2258 pass, 0 fail, 1 skip; card suite 12554 pass, 0 fail; check-types of the three packages exit 0; 240 random games with real cards without a fault; fuzz 240 games with 2 seats, 96 with 3 and 96 with 4, every game with a winner. Spec and quality pass: self-review; one independent verifier (sonnet) read the whole range and its findings are fixed. (2027-01-01)

## 📊 Result (2027-01-01)
Commits 5f9eebb95 and 540b24c7b. Not closed: on the code of plans 401 and 403 the gain is clear. The rule lives in its own step, `strategy/free-challenge.ts`, instead of `families/challenge.ts`, so that all three styles share it.

- The simple rule (every free challenge before a quest), tournament lists: board-control 0.519 (0.0062, 3,360 games), aggressive 0.587 (0.0116, 1,680 games).
- Tuning on generated decks, 800 games per cell, by what one lore given up costs in points (board-control / aggressive / best-deck-aware): any 0.543 / 0.631 / 0.540; 1 point 0.541 / 0.629 / 0.540; 2 points 0.528 / 0.613 / 0.535; 3 points 0.511 / 0.563 / 0.521. Chosen: 1 point.
- Final rule on the tournament lists, 1,680 games each: 0.540 (0.0072), 0.617 (0.0118), 0.541 (0.0066). No game undecided.
- The second commit: a defender that banishes its challenger when it is banished (Cheshire Cat - Not All There) is not a free challenge. Found by the independent review.
- The release review found more challenges that are not free: a defender that returns to hand (Scrooge McDuck - S.H.U.S.H. Agent) and abilities that put the last damage on the attacker (Merida - Gifted Archer, Bellwether - Master Manipulator). Fixed in 3f140b192, which also stops Kuzco's Palace from guarding characters that are not there. A second look at the fix found rarer cases, filed as 421.
