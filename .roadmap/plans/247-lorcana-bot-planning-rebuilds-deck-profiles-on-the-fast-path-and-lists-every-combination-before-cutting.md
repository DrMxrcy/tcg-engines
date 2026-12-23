---
id: 247
title: Lorcana: bot planning rebuilds deck profiles on the fast path and lists every combination before cutting
type: bug
version: 0.8.3
status: planned
created: 2026-12-23
---

# 🐛 Plan 247: Lorcana: bot planning rebuilds deck profiles on the fast path and lists every combination before cutting
> Type: bug · Target: v0.8.3

## 🔍 Symptom & Reproduction
- **Severity:** LOW. Found by the 2026-12-22 adversarial review (.roadmap/notes/review-2026-12-22/).
- **Observed:** Every rollout step builds both deck profiles, and large choices are listed in full first. Traced, not measured.
- **Expected:** Metadata is built once per plan and listing stops at the budget.
- **Repro steps:** Profile a rollout and a wide target choice.

## 🩺 Root Cause
- **Culprit:** lorcana-engine/src/automation/planner.ts:322, :1306, :1397 and fast-rollout.ts:295
- **Why:** buildTargetPriorityContext builds full metadata per target; the combination limit is infinite. The per-turn action limit also resets when the actor changes.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** bot choices change in the reference games.

## 🛠️ Checklist
- [ ] Step 1: Write a reproduction test and see it fail; close the item if it cannot fail
- [ ] Step 2: Share the metadata and cap the listing and the per-turn count.
- [ ] Step 3: Run the engine, card and adapter suites, types and lint on fivem; no new failures
