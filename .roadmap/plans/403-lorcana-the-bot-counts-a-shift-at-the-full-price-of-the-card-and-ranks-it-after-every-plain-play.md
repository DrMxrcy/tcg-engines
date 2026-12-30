---
id: 403
title: Lorcana: the bot counts a Shift at the full price of the card and ranks it after every plain play
type: bug
version: 0.9.0
status: planned
created: 2026-12-30
---

# 🐛 Plan 403: Lorcana: the bot counts a Shift at the full price of the card and ranks it after every plain play
> Type: bug · Target: v0.9.0

## 🔍 Symptom & Reproduction
- **Observed:** `getPlayCardNetCost` returns the printed cost for a Shift. `getPlayCardComplexity` adds 1 for a Shift or a sung song, so board-control and aggressive rank every plain character, item or location before it. With the base in play and the Shift card in hand, the bot plays something else first. The app measured this (project-ink plan 1691) and corrects the order in `bot-cost-lines.ts` for medium and hard.
- **Expected:** a Shift is counted at the ink it really costs, and a Shift or a sung song goes first when that makes the turn's plays worth more.
- **Repro steps:** a test position with a ready base, its Shift card and enough ink for the Shift only.

- **Size of the gain:** the app's own correction makes the bot play these lines, but did not raise its win rate on 14 tournament lists: 0.505 (0.009, 840 games). Fix it because the play looks wrong to a person, not for strength.

## 🩺 Root Cause
- **Culprit:** `automation/strategy/families/play-card.ts`
- **Why:** complexity was used as a stand-in for risk, and the Shift price was never read.

## ✅ Acceptance
- **Passes when:** test positions for a Shift and for a sung song play the better line and fail on the old code
- **Passes when:** the match runner with Shift decks and song decks shows how much more often the line is played, and a win rate not below 0.50 by more than 2 standard errors
- **Passes when:** suites at zero failures
- **Fails if:** the bot shifts onto an exerted or drying character when a ready one exists (plan 312), or sings with a character that should win the game by questing

## 🛠️ Checklist
- [ ] Step 1: Test positions -> target: automated-actions.test.ts
- [ ] Step 2: Read the real Shift cost, compare plays by total worth for the turn's ink; share the calculation with plan 401 -> target: automation/strategy
- [ ] Step 3: Match runner, suites; tell the app that `bot-cost-lines.ts` can go after its own comparison -> target: this plan, handoff
