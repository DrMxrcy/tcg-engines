---
id: 176
title: Lorcana: the caster can skip the owner's ordering prompt for Under the Sea by passing a full ordering when playing the card
type: bug
version: 0.4.0
status: done
created: 2026-12-20
foundIn: 137
---

# 🐛 Plan 176: Lorcana: the caster can skip the owner's ordering prompt for Under the Sea by passing a full ordering when playing the card
> Type: bug · Target: v0.4.0

## 🔍 Symptom & Reproduction
- **Observed:** Security review of ink/app (BUG-137): maybeSuspendForTargetOrdering returns early when resolutionInput.targets holds an exact ordering, before checking who supplied it. With orderBy "owner", the caster (cardPlayed.playerId) can pre-supply the order in playCard and the owner never chooses. Fix: when orderBy is owner and the chooser is not the caster, ignore pre-supplied ordering unless it comes from the owner resuming the pending effect.
- **Expected:**
- **Repro steps:**

## 🩺 Root Cause
- **Culprit:**
- **Why:**

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-20 repro rejected on ink/app 05a599c4b: P1 playCard(underTheSea, {targets:[b,a]}) -> "Target ... is not a legal target" INVALID_ACTION_TARGET
- **Passes when:** the regression test fails on the old code and passes on the fix
  > failed: 2026-12-20 not applicable: no fix warranted (not reproducible)
- **Fails if:** <previously green test or adjacent behavior breaks>

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: lane test: caster-supplied ordering rejected at playCard validation (INVALID_ACTION_TARGET) · forced past empty template (Root Cause, Acceptance) (2026-12-20)
- [x] Step 2: Apply the fix
  > evidence: no change: not reproducible (ruling 2026-12-20) · forced past empty template (Root Cause, Acceptance) (2026-12-20)
- [x] Step 3: Verify suite is green
  > evidence: no code change; Under the Sea 009 + Taran tests 14 pass on the lane · forced past empty template (Root Cause, Acceptance) · forced past unaccepted acceptance (#2) (2026-12-20)

## ⚖️ Rulings

- **Ruling (2026-12-20, engine):** 2026-12-20: not reproducible. playCard validates caster-supplied targets before the resolver (play-card.ts:2155 validate, :2803 execute); Under the Sea targets selector "all", so any named card is rejected (INVALID_ACTION_TARGET) and the exact-ordering early return in maybeSuspendForTargetOrdering is never reached with the caster's order. The security-review finding does not apply to the current entry points. Open rules question, not acted on: Taran - Magically Armed (011/044, orderBy "owner" in data, but the engine lets the controller's chosen order stand and its test locks that in) - CR 7.2.3 only gives the Under the Sea example; needs an official ruling before any change.
