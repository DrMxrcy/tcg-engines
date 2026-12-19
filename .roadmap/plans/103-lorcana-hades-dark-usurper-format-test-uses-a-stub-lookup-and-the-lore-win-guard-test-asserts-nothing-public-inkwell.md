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
