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
- **Expected:** An any-number (variable) discard only treats a selection as a discarder's answer when that discarder submitted it; carried-over contextTargets/currentTargets/targetSelectionResolved never skip a target player's prompt.
- **Repro steps:** Mock tests: (a) CHOSEN player + DISCARDED_COUNT whose player choice is promoted to contextTargets: the chosen player gets a 0..hand prompt; (b) EACH_OPPONENT any-number played with targets: []: the first opponent is still prompted.

## 🩺 Root Cause
- **Culprit:** composed-effect-resolver.ts selectionWasSubmitted (:3119-3122) plus discard-effect.ts variable branch dropping the actorId !== chooserId guard (:262-266), 1fad28e61.
- **Why:** BUG-99 keyed the answer to the first unresolved player without checking who supplied it.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** any BUG-76/93/99 discard test changes, Desperate Plan / Geppetto behaviour changes, or a chooser loops.

## 🛠️ Checklist
- [ ] Step 1: Write a reproduction test
- [ ] Step 2: Apply the fix
- [ ] Step 3: Verify suite is green
