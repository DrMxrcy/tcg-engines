---
id: 102
title: Lorcana: no test covers per-player gain-lore replacement or that a blocked player does not consume it; base-0 gain-lore now returns before the replacement runs
type: bug
version: 0.3.0
status: done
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
  > accepted: 2026-12-19 repro (base-0 gain with raising selfReplacement) now gains 2; verifier x2 CONFIRMED/PARTIAL: one-shot consumption unobservable in engine (no stateful gain-lore replacement exists) — recorded limitation
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-19 gain-lore-per-player-replacement.test.ts: a867ac730 1 fail (Expected 2 Received 0), fix 3 pass 0 fail
- **Fails if:** any EACH_PLAYER order test, the Snuggly Duckling / Seven Dwarfs' Mine tests or BUG-100 tests change; engine or card suite gains a failure.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: bun test gain-lore-per-player-replacement.test.ts on a867ac730: 2 pass 1 fail (Expected 2 Received 0); on upstream gain-lore: per-player order case fails (Expected 1 Received 3) (2026-12-19)
- [x] Step 2: Apply the fix
  > evidence: fix 0d2f55042 (stack 1edd10459): zero guard after per-player replacement + isFinite; 3 pass 0 fail; Snuggly Duckling, Seven Dwarfs Mine, each-player-active-first 6 pass. Verifier: blocked-player one-shot consumption is not observable (selfReplacement consume() no-op, no registered gain-lore replacement) — test pins skip + next player result only (2026-12-19)
- [x] Step 3: Verify suite is green
  > evidence: stack 683335320: check-types 3 pkgs exit 0; engine 1571 pass/1 fail, cards 11027 pass/7 fail, 0 new vs baseline; fuzz 60/60 winner GATE PASS; two independent Sonnet verifier passes (2026-12-19)
