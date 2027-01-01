---
id: 251
title: Bot: quest with Support first when it makes a strength-based removal lethal
type: feature
version: 0.9.0
status: planned
created: 2026-12-23
---

# Plan 251: Bot: quest with Support first when it makes a strength-based removal lethal
> Type: feature · Target: v0.9.0

## 🎯 Target Scope & Boundaries
- **Core objective:** When a Support character can raise the strength of a character whose ability deals damage equal to its strength, and that makes the removal lethal, the bot quests with Support first. From app handoff 3, item 12.
- **Out of scope:** Rules changes; other combinations. Waits until v0.8.2 and v0.8.3 ship, because those releases compare bot games before and after.

## 🏗️ Architectural Blueprint
- **Files to create:** none
- **Files to modify:** to be decided in step 2 (automation/planner.ts or deck-aware-strategy.ts)
- **Schema/interface changes:** none
- **Downstream impact:** bot play in the app after a pin move

## ✅ Acceptance
- **Passes when:** in the test position the bot quests with Support onto the remover, then banishes the target
- **Passes when:** in 200 two-player bot games every changed decision comes from this rule, and the bot does not win less often
- **Fails if:** the bot quests with Support when the removal is already lethal, stays short of lethal, or the quest exposes the character to a worse loss; or the bot uses hidden information.

## 🚶 Step-by-Step Checklist
- [ ] Step 1: Write a test position with real cards where the bot misses the play; close the item if the bot already finds it -> target: automated-actions.test.ts
- [ ] Step 2: Decide where the check belongs and record it as a ruling -> target: this plan
- [ ] Step 3: Add the check -> target: lorcana-engine/src/automation
- [ ] Step 4: Run the suites and the bot-game comparison on fivem -> target: suites

## ⚖️ Rulings

- **Ruling (2026-12-31, agent):** The check is a step of its own after the ranking (strategy/strength-strike.ts), shared by all three styles, next to the target step of plan 419. The planner lists what is legal and does not weigh moves, and the same line must work for the two styles that have no deck-aware score. The kill alone must be worth more than the Support character if that one could be banished; the lore it gains does not count toward that.
