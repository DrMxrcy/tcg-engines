---
id: 109
title: Lorcana: an any-number discard treats selection state already on the input as the first discarder's answer (chosen-player discards, EACH_OPPONENT played with targets: [])
type: bug
version: 0.3.0
status: planned
created: 2026-12-19
foundIn: 99
---

# 🐛 Plan 109: Lorcana: an any-number discard treats selection state already on the input as the first discarder's answer (chosen-player discards, EACH_OPPONENT played with targets: [])
> Type: bug · Target: v0.3.0

## 🔍 Symptom & Reproduction
- **Observed:** Fable adversarial review of v0.2.0: selectionWasSubmitted (composed-effect-resolver.ts:3119-3122) is true for contextTargets/currentTargets/targetSelectionResolved; the variable branch dropped the actorId !== chooserId guard (discard-effect.ts:262-266). A CHOSEN player whose selection is promoted to contextTargets is never prompted; play-card.ts:2911 and resolve-bag.ts:1273 set targetSelectionResolved for targets: []. No current card. Also: discard-zero-minimum-per-player.test.ts is committed mode 100755.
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
