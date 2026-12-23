---
id: 227
title: Lorcana: a Shift with a discard cost is offered when the cost cannot be paid
type: bug
version: 0.8.2
status: planned
created: 2026-12-23
---

# 🐛 Plan 227: Lorcana: a Shift with a discard cost is offered when the cost cannot be paid
> Type: bug · Target: v0.8.2

## 🔍 Symptom & Reproduction
- **Severity:** MEDIUM. Found by the 2026-12-22 adversarial review (.roadmap/notes/review-2026-12-22/).
- **Observed:** Li Shang - Valorous General is listed under shiftCard with no other card in hand, then refused. Traced, not run.
- **Expected:** The Shift is offered only when enough other cards can pay.
- **Repro steps:** List moves with only Li Shang in hand and a Shift target in play.

## 🩺 Root Cause
- **Culprit:** lorcana-engine/src/lorcana-engine-base.ts:840, :5046, :5560
- **Why:** SHIFT_DISCARD_REQUIRED counts as discoverable even when the selectable costs are insufficient. Likely visible in the app.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** a payable Shift disappears from the list.

## 🛠️ Checklist
- [ ] Step 1: Write a reproduction test and see it fail; close the item if it cannot fail
- [ ] Step 2: Return false when the selectable costs are insufficient.
- [ ] Step 3: Run the engine, card and adapter suites, types and lint on fivem; no new failures
