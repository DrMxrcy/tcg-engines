---
id: 404
title: Bot: take a challenge that costs nothing before questing
type: feature
version: 0.9.0
status: planned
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
- **Passes when:** with plan 401 already in, the match runner shows a win rate above 0.50 by more than 2 standard errors; close the item without a change if it does not
- **Fails if:** a winning quest is delayed, or games end undecided

## 🚶 Step-by-Step Checklist
- [ ] Step 1: Measure the simple rule on top of plan 401 -> target: this plan
- [ ] Step 2: Tune by lore given up against lore removed, or close the item -> target: families/challenge.ts
- [ ] Step 3: Suites and match runner -> target: this plan
