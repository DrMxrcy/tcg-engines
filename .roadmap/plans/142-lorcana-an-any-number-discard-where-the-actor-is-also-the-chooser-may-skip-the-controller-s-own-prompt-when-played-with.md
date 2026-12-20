---
id: 142
title: Lorcana: an any-number discard where the actor is also the chooser may skip the controller's own prompt when played with targets: [] (targetSelectionResolved still counts as an answer)
type: bug
version: 0.4.0
status: done
created: 2026-12-19
---

# 🐛 Plan 142: Lorcana: an any-number discard where the actor is also the chooser may skip the controller's own prompt when played with targets: [] (targetSelectionResolved still counts as an answer)
> Type: bug · Target: v0.4.0

## 🔍 Symptom & Reproduction
- **Observed:** v0.3.0 spec review (UNVERIFIED, needs a repro): composed-effect-resolver.ts:3244 still treats targetSelectionResolved === true as a submitted answer; play-card.ts:2869 sets it for any targets: []. BUG-109 fixed the chooser != actor case (discard-effect.ts:285); only EACH_OPPONENT is tested (discard-zero-minimum-per-player.test.ts:243). Try an each-player any-number discard played with targets: [].
- **Expected:** An any-number discard where the actor is also the chooser always prompts that player, even when played with targets: [].
- **Repro steps:** Play an each-player any-number discard with targets: [] (unverified; write the repro first).

## 🩺 Root Cause
- **Culprit:** lorcana-engine/src/runtime-moves/resolution/action-effects/composed-effect-resolver.ts:3244 treats targetSelectionResolved as an answer; play-card.ts:2869 sets it for targets: [].
- **Why:** BUG-109 fixed only chooser != actor.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-20 not a bug: the skipped prompt is the intended, upstream-tested behaviour (201-desperate-plan.test.ts:174, 8 pass on fivem)
- **Passes when:** the regression test fails on the old code and passes on the fix
  > failed: 2026-12-20 not applicable: no fix (a fix would break the upstream Desperate Plan test)
- **Fails if:** BUG-109 tests regress. Close as not-a-bug if the repro does not fail.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: code reading + Desperate Plan tests 8 pass on fivem (f4939124f) (2026-12-20)
- [x] Step 2: Apply the fix
  > evidence: no change: not a bug (ruling 2026-12-20) (2026-12-20)
- [x] Step 3: Verify suite is green
  > evidence: no code change · forced past unaccepted acceptance (#2) (2026-12-20)

## ⚖️ Rulings

- **Ruling (2026-12-20, engine):** 2026-12-20: not a bug. When the actor is also the chooser, targets [] sent with the play is their own answer (discard-effect.ts answeredVariableSelection; play-card.ts:2869). Upstream locks this in: 008/actions/201-desperate-plan.test.ts:174 "allows choosing zero cards in the discard branch" (from upstream a01843c2b, present in 6de59de1). This is an engine protocol choice, not a rules question; BUG-109 (answering for another player) is unaffected. If the app wants a prompt anyway, that is an app-side input choice (do not send [] at play).
