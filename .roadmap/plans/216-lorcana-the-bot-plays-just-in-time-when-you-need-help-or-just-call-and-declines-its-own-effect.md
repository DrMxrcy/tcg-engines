---
id: 216
title: Lorcana: the bot plays Just in Time, When You Need Help or Just Call and declines its own effect
type: bug
version: 0.8.0
status: done
created: 2026-12-22
foundIn: 209
---

# 🐛 Plan 216: Lorcana: the bot plays Just in Time, When You Need Help or Just Call and declines its own effect
> Type: bug · Target: v0.8.0

## 🔍 Symptom & Reproduction
- **Observed:** Older than v0.7.0, traced by the Fable review, not reproduced. playCard candidates with resolveOptional false sort before the accepted ones in every strategy, so the bot discards the action for nothing. The deck-aware level-score rule of plan 209 covers only resolveBag and resolveEffect.
- **Expected:** The bot plays such an action only when it has a card to play with it, and otherwise keeps it.
- **Repro steps:** Just in Time in hand with nothing it can play (`001/actions/029` test).

## 🩺 Root Cause
- **Culprit:** `automation/planner.ts`.
- **Why:** The declining candidate sorted before the accepting ones. An action whose only effect is an optional free play is now offered to the bot only with a target.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-22 Just in Time card test fails before, passes after; ink/app ebc3b8839 (fivem): engine 1877 pass/1 known fail, cards 12003 pass/7 known fail, adapter 52 pass, types clean. Bot games on d389458e5, one log-only commit earlier: 200 of 200 two-player games identical to v0.7.0, 500 of 500 games with 3-4 players won without issues
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-22 Just in Time card test fails before, passes after
- **Fails if:** a human player can no longer play the card without a target.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: Just in Time card test fails before, passes after (2026-12-22)
- [x] Step 2: Apply the fix
  > evidence: ebc3b8839; reviewed twice by an independent Fable reviewer, second verdict ship (2026-12-22)
- [x] Step 3: Verify suite is green
  > evidence: ink/app ebc3b8839 (fivem): engine 1877 pass/1 known fail, cards 12003 pass/7 known fail, adapter 52 pass, types clean. Bot games on d389458e5, one log-only commit earlier: 200 of 200 two-player games identical to v0.7.0, 500 of 500 games with 3-4 players won without issues (2026-12-22)
