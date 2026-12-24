---
id: 318
title: Lorcana: the state prepared for logging still holds every hand and deck
type: bug
version: 0.8.5
status: planned
created: 2026-12-24
---

# 🐛 Plan 318: Lorcana: the state prepared for logging still holds every hand and deck
> Type: bug · Target: v0.8.5

## 🔍 Symptom & Reproduction
- **Observed:** Adversarial review of 2026-12-24, finding 19 ([triage](../notes/2026-12-24-adversarial-review-890e74980-triage.md)). Read in the code at ink/app 35bdfceb1, not reproduced yet; paths under lorcana-engine/src unless noted. Plan 263 fixed the replay and save filters. core/runtime/security.ts:343 StateSanitizer.forLogging removes the seed but keeps all private zones and the game data.
- **Expected:** A state made for logs names no hidden card.
- **Repro steps:** Sanitize a started game and search it for the hand and deck ids.

## 🩺 Root Cause
- **Culprit:** core/runtime/security.ts:343-353.
- **Why:** To be confirmed by the reproduction test.

## ✅ Acceptance
- **Passes when:** no hidden card id is left, or the function is gone
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** an error report loses the public state

## 🛠️ Checklist
- [ ] Step 1: Check who calls it; if nothing does, removing it is the fix
- [ ] Step 2: Write a reproduction test; if the bug does not reproduce, record that with the test and stop
- [ ] Step 3: Apply the fix
- [ ] Step 4: Verify the engine, card and adapter suites and check-types are green on fivem
