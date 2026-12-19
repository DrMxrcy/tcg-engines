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
- **Expected:** A test pins the per-player gain-lore replacement order and that a player blocked from gaining lore does not use up a one-shot replacement. A base-0 gain-lore with a raising selfReplacement still gains (the replacement runs before the zero check), matching pre-BUG-100 behaviour.
- **Repro steps:** Engine test: EACH_PLAYER gain-lore with a one-shot replacement candidate; block the active player from gaining lore; assert the next player gets the replacement. Second test: gain-lore amount 0 with a selfReplacement that raises it; assert lore is gained.

## 🩺 Root Cause
- **Culprit:** `gain-lore-effect.ts` (BUG-100 branch a867ac730): early return on gainBaseAmount <= 0 before gainAmountForPlayer runs the replacement.
- **Why:** BUG-100 moved the replacement per player and kept the old zero guard in front of it; no test covered either path.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** any EACH_PLAYER order test, the Snuggly Duckling / Seven Dwarfs' Mine tests or BUG-100 tests change; engine or card suite gains a failure.

## 🛠️ Checklist
- [ ] Step 1: Write a reproduction test
- [ ] Step 2: Apply the fix
- [ ] Step 3: Verify suite is green
