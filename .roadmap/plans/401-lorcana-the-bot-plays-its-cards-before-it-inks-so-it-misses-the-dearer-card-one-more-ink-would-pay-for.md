---
id: 401
title: Lorcana: the bot plays its cards before it inks, so it misses the dearer card one more ink would pay for
type: bug
version: 0.9.0
status: planned
created: 2026-12-30
---

# 🐛 Plan 401: Lorcana: the bot plays its cards before it inks, so it misses the dearer card one more ink would pay for
> Type: bug · Target: v0.9.0

## 🔍 Symptom & Reproduction
- **Observed:** by the fixed order in the code (the position itself is step 1), with 3 ink ready, a 3-cost and a 4-cost card in hand and the ink drop still unused, the bot plays the 3-cost card, quests, and inks last. The 4-cost card it could have played stays in hand. Inking first in that case won, against the bot as it is (mirrored games on ink/app aedd75d77, both seats, 400 deck pairs = 800 games per row, standard error in brackets):
  - board-control, first sample: 0.656 (0.013); fresh sample: 0.661 (0.014)
  - aggressive (best-total-spend rule): 0.662 (0.012)
  - best-deck-aware, the app's tempo style (best-total-spend rule): 0.574 (0.013)
  - always inking first is worse: 0.417 (0.014)
  - on 14 real tournament lists of December 2026, one per ink pair, all 105 matchups, 840 games per row (error over matchups): board-control 0.615 (0.014), aggressive 0.649 (0.013), best-deck-aware 0.561 (0.012), and on top of the app's own Shift and song layer (its Hard bot) 0.615 (0.013). For board-control no deck did worse than with today's bot.
- **Expected:** the bot inks first when the extra ink lets it play a dearer card, and does not spend that card as ink.
- **Repro steps:** see the variants `inkCurve` and `inkPlan` in `.roadmap/notes/bot-research/zz-bot-research.test.ts.txt`.

## 🩺 Root Cause
- **Culprit:** `getFamilyOrder` in `automation/strategy/common.ts`: playCard 4, quest 4.5, putCardIntoInkwell 5. The deck-aware strategies build on the same order.
- **Why:** the order is fixed per kind of move; nothing looks at what one more ink would pay for.

## ✅ Acceptance
- **Passes when:** a test position with 3 ink, a 3-cost and a 4-cost card and a spare inkable card inks the spare card, then plays the 4-cost card; it fails on the old code
- **Passes when:** the bot still plays first when an extra ink buys nothing better, and never inks its only copy of the card it wants to play
- **Passes when:** the match runner (plan 400) on the 14 tournament lists shows a win rate above 0.50 by more than 2 standard errors for all three styles, and at least 0.58 for board-control and aggressive
- **Passes when:** engine and card suites at zero failures; bot games with 2, 3 and 4 seats all end with a winner
- **Fails if:** plan 211's Shift-pair rule breaks (`strategy/shift-lines.test.ts`), or the hand of another player is read

## 🛠️ Checklist
- [ ] Step 1: Test positions that fail on the old code -> target: automated-actions.test.ts
- [ ] Step 2: Ink first when it pays for a dearer card; use the simple rule (a card costing exactly one more); the best-total-spend rule was no better (0.612 against 0.615) and slower. Shift and song costs come with plan 403 -> target: automation/strategy
- [ ] Step 3: Match runner for all three styles, suites, bot games -> target: this plan
