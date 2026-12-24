---
id: 310
title: Lorcana: one card may pay two exert costs of the same ability
type: bug
version: 0.8.5
status: planned
created: 2026-12-24
---

# 🐛 Plan 310: Lorcana: one card may pay two exert costs of the same ability
> Type: bug · Target: v0.8.5

## 🔍 Symptom & Reproduction
- **Observed:** Adversarial review of 2026-12-24, finding 21 ([triage](../notes/2026-12-24-adversarial-review-890e74980-triage.md)). Reported by the review; not checked in the code. The review says an ability's own exert cost and its chosen exert costs are not compared, and that chosen items are left out of the basic cost check. activate-ability.ts:290 does refuse duplicates among chosen items.
- **Expected:** Every exert cost uses a different ready card.
- **Repro steps:** Choose the source item itself for an ability that also exerts it.

## 🩺 Root Cause
- **Culprit:** activate-ability.ts:247-315 and :1155, to confirm.
- **Why:** To be confirmed by the reproduction test.

## ✅ Acceptance
- **Passes when:** the same card cannot pay twice, or the finding is recorded as refuted with a test
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** an ability with one exert cost is refused

## 🛠️ Checklist
- [ ] Step 1: Write a reproduction test; if the bug does not reproduce, record that with the test and stop
- [ ] Step 2: Apply the fix
- [ ] Step 3: Verify the engine, card and adapter suites and check-types are green on fivem
