---
id: 403
title: Lorcana: the bot counts a Shift at the full price of the card and ranks it after every plain play
type: bug
version: 0.9.0
status: done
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
  > accepted: 2027-01-01 cost-lines tests: 18 pass, 12 of them fail on the old code
- **Passes when:** the match runner with Shift decks and song decks shows how much more often the line is played, and a win rate not below 0.50 by more than 2 standard errors
  > accepted: 2027-01-01 1,680 games per style: 0.513 (0.0065), 0.499 (0.0057), 0.513 (0.0055), none below 0.50 by 2 standard errors; Shifts per game up 2 to 4 times, sung songs up 22 to 40%. The tournament lists hold the Shift and song decks; no separate deck set was used
- **Passes when:** suites at zero failures
  > accepted: 2027-01-01 Gate on af0d73ad2: engine suite 2258 pass, 0 fail, 1 skip; card suite 12554 pass, 0 fail; check-types of the three packages exit 0; 240 random games with real cards without a fault; fuzz 240 games with 2 seats, 96 with 3 and 96 with 4, every game with a winner.
- **Fails if:** the bot shifts onto an exerted or drying character when a ready one exists (plan 312), or sings with a character that should win the game by questing

## 🛠️ Checklist
- [x] Step 1: Test positions -> target: automated-actions.test.ts
  > evidence: cost-lines tests written first, 12 fail on the old code (2027-01-01)
- [x] Step 2: Read the real Shift cost, compare plays by total worth for the turn's ink; share the calculation with plan 401 -> target: automation/strategy
  > evidence: Real Shift price and worth of the turn in strategy/cost-lines.ts, shared with plan 401 (2027-01-01)
- [x] Step 3: Match runner, suites; tell the app that `bot-cost-lines.ts` can go after its own comparison -> target: this plan, handoff
  > evidence: Matches above; Gate on af0d73ad2: engine suite 2258 pass, 0 fail, 1 skip; card suite 12554 pass, 0 fail; check-types of the three packages exit 0; 240 random games with real cards without a fault; fuzz 240 games with 2 seats, 96 with 3 and 96 with 4, every game with a winner. Spec and quality pass: self-review; one independent verifier (sonnet) read the whole range and its findings are fixed. The app is told in the handoff note (2027-01-01)

## 📊 Result (2027-01-01)
Commit c27fab999. The price of a Shift is the ink it costs, and a Shift or sung song goes first when the turn's plays are worth more (shared with plan 401).

| Style, new against plan 401, 1,680 games | Win rate (standard error) | Shifts per game | Sung songs per game |
|---|---|---|---|
| board-control | 0.513 (0.0065) | 0.10 to 0.38 | 0.61 to 0.75 |
| aggressive | 0.499 (0.0057) | 0.09 to 0.32 | 0.60 to 0.74 |
| best-deck-aware | 0.513 (0.0055) | 0.09 to 0.18 | 0.47 to 0.66 |
