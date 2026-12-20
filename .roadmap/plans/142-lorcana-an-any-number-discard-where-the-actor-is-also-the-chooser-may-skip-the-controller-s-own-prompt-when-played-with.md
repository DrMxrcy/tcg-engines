---
id: 142
title: Lorcana: an any-number discard where the actor is also the chooser may skip the controller's own prompt when played with targets: [] (targetSelectionResolved still counts as an answer)
type: bug
version: 0.4.0
status: planned
created: 2026-12-19
---

# 🐛 Plan 142: Lorcana: an any-number discard where the actor is also the chooser may skip the controller's own prompt when played with targets: [] (targetSelectionResolved still counts as an answer)
> Type: bug · Target: v0.4.0

## 🔍 Symptom & Reproduction
- **Observed:** v0.3.0 spec review (UNVERIFIED, needs a repro): composed-effect-resolver.ts:3244 still treats targetSelectionResolved === true as a submitted answer; play-card.ts:2869 sets it for any targets: []. BUG-109 fixed the chooser != actor case (discard-effect.ts:285); only EACH_OPPONENT is tested (discard-zero-minimum-per-player.test.ts:243). Try an each-player any-number discard played with targets: [].
- **Expected:**
- **Repro steps:**

## 🩺 Root Cause
- **Culprit:**
- **Why:**

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** <previously green test or adjacent behavior breaks>

## 🛠️ Checklist
- [ ] Step 1: Write a reproduction test
- [ ] Step 2: Apply the fix
- [ ] Step 3: Verify suite is green
