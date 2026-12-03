---
id: 29
title: Lorcana: Alma - Accepting Grandmother triggers once per singer under Sing Together, printed text says one or more of your characters (set8-034, also Pepa set7-037)
type: bug
version: 0.1.0
status: planned
created: 2026-12-03
---

# 🐛 Plan 29: Lorcana: Alma - Accepting Grandmother triggers once per singer under Sing Together, printed text says one or more of your characters (set8-034, also Pepa set7-037)
> Type: bug · Target: v0.1.0

## 🔍 Symptom & Reproduction
- **Observed:** Found during BUG-5. Sing Together with 2 singers queues 2 THE MIRACLE IS YOU bag items (test 008/characters/034 'readies all singers when multiple characters sing together': expected 1, received 2). play-card.ts emits one sing event per singer; triggered-abilities/index.ts declares deduplicatedSingBatches but never uses it. once-per-song (Pepa's marker) does not fit Alma: it scopes the usage key per song, which breaks her once-per-turn check (tried, reverted). Second item resolves with no effect, so the visible cost is an extra prompt.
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
