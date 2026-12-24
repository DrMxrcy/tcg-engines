---
id: 310
title: Lorcana: one card may pay two exert costs of the same ability
type: bug
version: 0.8.5
status: done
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
- **Why:** The ability's own exert cost and the chosen exert costs were never compared.

## ✅ Acceptance
- **Passes when:** the same card cannot pay twice, or the finding is recorded as refuted with a test
  > accepted: 2026-12-24 exert-cost-source.test.ts: the same card is refused for both exerts, 3 of its tests fail on v0.8.4
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 bun test of the item's test files on fivem: 3 fail on the v0.8.4 code (24716f4c5), 6 pass and 0 fail at ink/app e78bcd69e
- **Fails if:** an ability with one exert cost is refused

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test; if the bug does not reproduce, record that with the test and stop
  > evidence: bun test of the item's test files on fivem: 3 fail on the v0.8.4 code (24716f4c5), 6 pass and 0 fail at ink/app e78bcd69e (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: bun test of the item's test files on fivem: 3 fail on the v0.8.4 code (24716f4c5), 6 pass and 0 fail at ink/app e78bcd69e (2026-12-24)
- [x] Step 3: Verify the engine, card and adapter suites and check-types are green on fivem
  > evidence: fivem at ink/app e78bcd69e: engine 2027 pass, cards 12287, server adapter 58, interaction 61, types 78, simulator 1620, 0 fail; check-types clean. Self-reviewed for spec and quality; the high-risk plans also had one independent review by a different model. (2026-12-24)
