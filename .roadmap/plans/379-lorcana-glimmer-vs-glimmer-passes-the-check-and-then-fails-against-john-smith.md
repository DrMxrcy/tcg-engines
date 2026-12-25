---
id: 379
title: Lorcana: Glimmer vs Glimmer passes the check and then fails against John Smith
type: bug
version: 0.8.10
status: done
created: 2026-12-25
---

# 🐛 Plan 379: Lorcana: Glimmer vs Glimmer passes the check and then fails against John Smith
> Type: bug · Target: v0.8.10

## 🔍 Symptom & Reproduction
- **Observed:** Release review of v0.8.9, 4 players: validate accepts Glimmer vs Glimmer (005/130) against John Smith - Undaunted Protector, execute fails with TARGET_DO_YOUR_WORST_RESTRICTION, and the planner lists the move. Same on 2c87370d2.
- **Expected:** A play that its check accepts also runs.
- **Repro steps:** guesses-while-playing.test.ts, "a character that must be chosen if able": John Smith - Undaunted Protector on the other side, Glimmer vs Glimmer or Bounce sent with only the first target.

## 🩺 Root Cause
- **Culprit:** moves/core/play-card.ts, execute
- **Why:** The check and the play each built their own copy of what the action may choose, and the copy of the play left out which target belongs to which part. Seen in 2 and 3 seats too, not only 4, and with Bounce.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-25 Glimmer vs Glimmer and Bounce with John Smith run after their check; verifier swept 345 actions, 14471 accepted answers, none thrown (4 seats only partly)
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-25 guesses-while-playing.test.ts: both cards fail on d908535f0, pass now
- **Fails if:** any suite failure, or a check that refuses a target that was legal before

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: guesses-while-playing.test.ts: both cards fail on d908535f0, pass now; engine 2123/0, cards 12370/0, adapter 60/0, interaction 61/0, types 78/0, type checks clean at c64680299; independent verifier (sonnet) CONFIRMED after one round of fixes; spec pass was self-review (2026-12-25)
- [x] Step 2: Apply the fix
  > evidence: guesses-while-playing.test.ts: both cards fail on d908535f0, pass now; engine 2123/0, cards 12370/0, adapter 60/0, interaction 61/0, types 78/0, type checks clean at c64680299; independent verifier (sonnet) CONFIRMED after one round of fixes; spec pass was self-review (2026-12-25)
- [x] Step 3: Verify suite is green
  > evidence: guesses-while-playing.test.ts: both cards fail on d908535f0, pass now; engine 2123/0, cards 12370/0, adapter 60/0, interaction 61/0, types 78/0, type checks clean at c64680299; independent verifier (sonnet) CONFIRMED after one round of fixes; spec pass was self-review (2026-12-25)
