---
id: 103
title: Lorcana: Hades - Dark Usurper format test uses a stub lookup and the lore-win guard test asserts nothing; public inkwell reveal still logs as a look
type: bug
version: 0.3.0
status: planned
created: 2026-12-19
foundIn: 30
---

# 🐛 Plan 103: Lorcana: Hades - Dark Usurper format test uses a stub lookup and the lore-win guard test asserts nothing; public inkwell reveal still logs as a look
> Type: bug · Target: v0.3.0

## 🔍 Symptom & Reproduction
- **Observed:** v0.2.0 review: card test :94 passes sets: [] instead of getLorcanaCardFormatLookup; win-game-effect.test.ts:154 exercises no win path; reveal-inkwell-effect.ts:83,88 reuse lookAtInkwell. App-side: confirm the app format lookup knows hDu, else validate-deck skips set legality.
- **Expected:** The Hades format test uses the real getLorcanaCardFormatLookup and shows Hades illegal in every format; the lore-win guard test drives two real wins in one move with different winners and fails without the guard; the public inkwell reveal logs as a reveal (its own typed entry, card ids visible to all) instead of lookAtInkwell.
- **Repro steps:** Hades card test :94 passes sets: []; testing/win-game-effect.test.ts:102-126 passes without the live-status guard; reveal-inkwell-effect.ts:83,88 emits lookAtInkwell for the public case.

## 🩺 Root Cause
- **Culprit:** FEAT-30 tests (feat/lorcana-hades-dark-usurper cb787eb98) and reveal-inkwell-effect.ts public branch.
- **Why:** Tests were written against stubs; the public reveal reused the private look log.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** Pongo or Minnie private inkwell look logs change, any Hades behaviour changes, or the app-facing typed log ids for existing effects change.

## 🛠️ Checklist
- [ ] Step 1: Write a reproduction test
- [ ] Step 2: Apply the fix
- [ ] Step 3: Verify suite is green
