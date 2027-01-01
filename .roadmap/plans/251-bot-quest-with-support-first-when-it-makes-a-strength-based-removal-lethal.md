---
id: 251
title: Bot: quest with Support first when it makes a strength-based removal lethal
type: feature
version: 0.9.0
status: done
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
  > accepted: 2027-01-01 support-strike-bot tests: Mickey Mouse - Leader of the Band quests onto the remover, then Ambush! or Wasabi banishes the target
- **Passes when:** in 200 two-player bot games every changed decision comes from this rule, and the bot does not win less often
  > accepted: 2027-01-01 400 games per style on four strike decks: 155, 122 and 99 changed decisions, all from this rule; win rates 0.530, 0.523, 0.503, none below 0.50
- **Fails if:** the bot quests with Support when the removal is already lethal, stays short of lethal, or the quest exposes the character to a worse loss; or the bot uses hidden information.

## 🚶 Step-by-Step Checklist
- [x] Step 1: Write a test position with real cards where the bot misses the play; close the item if the bot already finds it -> target: automated-actions.test.ts
  > evidence: Test positions with Ambush! and Wasabi that the old bot missed (2027-01-01)
- [x] Step 2: Decide where the check belongs and record it as a ruling -> target: this plan
  > evidence: Ruling recorded: own step after the ranking, strategy/strength-strike.ts (2027-01-01)
- [x] Step 3: Add the check -> target: lorcana-engine/src/automation
  > evidence: strategy/strength-strike.ts, 18 tests (2027-01-01)
- [x] Step 4: Run the suites and the bot-game comparison on fivem -> target: suites
  > evidence: Comparison above; Gate on af0d73ad2: engine suite 2258 pass, 0 fail, 1 skip; card suite 12554 pass, 0 fail; check-types of the three packages exit 0; 240 random games with real cards without a fault; fuzz 240 games with 2 seats, 96 with 3 and 96 with 4, every game with a winner. Spec and quality pass: self-review; one independent verifier (sonnet) read the whole range and its findings are fixed. (2027-01-01)

## ⚖️ Rulings

- **Ruling (2026-12-31, agent):** The check is a step of its own after the ranking (strategy/strength-strike.ts), shared by all three styles, next to the target step of plan 419. The planner lists what is legal and does not weigh moves, and the same line must work for the two styles that have no deck-aware score. The kill alone must be worth more than the Support character if that one could be banished; the lore it gains does not count toward that.

## 📊 Result (2027-01-01)
Commits 5aafc592b and 540b24c7b (Wasabi does not strike into a defender that banishes him). On four decks with strike cards, 400 games per style: board-control 0.530 (0.0143), aggressive 0.523 (0.0058), best-deck-aware 0.503 (0.0045). All 376 changed decisions came from the rule.
