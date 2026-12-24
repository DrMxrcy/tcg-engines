---
id: 256
title: Lorcana: the printed replacement index is cached by state ID and match ID, so another engine with the same match ID can serve a stale one
type: bug
version: 0.8.3
status: planned
created: 2026-12-24
foundIn: 221
---

# 🐛 Plan 256: Lorcana: the printed replacement index is cached by state ID and match ID, so another engine with the same match ID can serve a stale one
> Type: bug · Target: v0.8.3

## 🔍 Symptom & Reproduction
- **Observed:** effects/replacement-effects.ts:35 and :70. Reproduced by the v0.8.2 release review with a forced shared match ID: Lilo - Bundled Up takes 1 damage instead of 0 at the same state ID.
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
