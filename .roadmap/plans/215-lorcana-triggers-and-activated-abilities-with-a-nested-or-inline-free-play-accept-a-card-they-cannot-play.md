---
id: 215
title: Lorcana: triggers and activated abilities with a nested or inline free play accept a card they cannot play
type: bug
version: 0.8.0
status: done
created: 2026-12-22
foundIn: 209
---

# 🐛 Plan 215: Lorcana: triggers and activated abilities with a nested or inline free play accept a card they cannot play
> Type: bug · Target: v0.8.0

## 🔍 Symptom & Reproduction
- **Observed:** Older than v0.7.0, traced by the Fable review, not reproduced. Prince John - Gold Lover activated with an item costing 6 or more exerts and plays nothing (his test asserts success). Lady Tremaine - Sinister Socialite accepts an action costing 6 or more from the trigger. Woody - Helping a Friend and Buzz Lightyear - Providing Cover look open the same way (inferred). Only a top-level or optional play-card reaches validatePlayCardEffectSelection in resolve-bag.ts, and activate-ability.ts never calls it.
- **Expected:** A card the effect cannot play is refused, and the player can still choose again or decline.
- **Repro steps:** Prince John - Gold Lover with an item costing 6 or more; Lady Tremaine - Sinister Socialite with an action costing 6 or more (their card tests).

## 🩺 Root Cause
- **Culprit:** `resolve-bag.ts`, `resolve-effect.ts` and `activate-ability.ts`.
- **Why:** Only a top-level or optional play-card reached the check. `getTargetedPlayCardEffect` now finds the play-card inside sequences, choices and conditions, and activated abilities are checked before the cost is paid.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-22 Prince John and Lady Tremaine card tests fail before, pass after; Hades - Double Dealer covers an implied banish cost; ink/app ebc3b8839 (fivem): engine 1877 pass/1 known fail, cards 12003 pass/7 known fail, adapter 52 pass, types clean. Bot games on d389458e5, one log-only commit earlier: 200 of 200 two-player games identical to v0.7.0, 500 of 500 games with 3-4 players won without issues
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-22 Prince John and Lady Tremaine card tests fail before, pass after; Hades - Double Dealer covers an implied banish cost
- **Fails if:** a legal free play is refused.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: Prince John and Lady Tremaine card tests fail before, pass after; Hades - Double Dealer covers an implied banish cost (2026-12-22)
- [x] Step 2: Apply the fix
  > evidence: ebc3b8839; reviewed twice by an independent Fable reviewer, second verdict ship (2026-12-22)
- [x] Step 3: Verify suite is green
  > evidence: ink/app ebc3b8839 (fivem): engine 1877 pass/1 known fail, cards 12003 pass/7 known fail, adapter 52 pass, types clean. Bot games on d389458e5, one log-only commit earlier: 200 of 200 two-player games identical to v0.7.0, 500 of 500 games with 3-4 players won without issues (2026-12-22)
