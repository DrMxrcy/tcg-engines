---
id: 102
title: Lorcana: no test covers per-player gain-lore replacement or that a blocked player does not consume it; base-0 gain-lore now returns before the replacement runs
type: bug
version: 0.3.0
status: planned
created: 2026-12-19
foundIn: 100
---

# 🐛 Plan 102: Lorcana: no test covers per-player gain-lore replacement or that a blocked player does not consume it; base-0 gain-lore now returns before the replacement runs
> Type: bug · Target: v0.3.0

## 🔍 Symptom & Reproduction
- **Observed:** v0.2.0 review: BUG-100 added only order tests. gain-lore-effect.ts returns early when the base amount is 0, before selfReplacement; no card does this today (Snuggly Duckling, Seven Dwarfs' Mine use amount 1).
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
