---
id: 227
title: Lorcana: a Shift with a discard cost is offered when the cost cannot be paid
type: bug
version: 0.8.2
status: done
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
  > accepted: 2026-12-23 112-li-shang-valorous-general-shift-offer.test.ts: the Shift is not offered with no payable card
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-23 at 5b6497aa5 all 3 tests fail; at 8c406dde1 they pass
- **Fails if:** a payable Shift disappears from the list.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test and see it fail; close the item if it cannot fail
  > evidence: Reproduced: the new test fails at 5b6497aa5 (2026-12-23)
- [x] Step 2: Return false when the selectable costs are insufficient.
  > evidence: 8c406dde1: a discard-cost Shift counts as discoverable only when a sufficient discard cost was found (2026-12-23)
- [x] Step 3: Run the engine, card and adapter suites, types and lint on fivem; no new failures
  > evidence: fivem at 96f4c1640: engine 1879 pass / 1 fail, cards 12041 pass / 7 fail, server adapter 52 pass / 0 fail; the failure names equal those of 5b6497aa5 (admission test, 7x generate-legacy-card-map). tsc clean for engine, cards and types (the adapter reports only missing modules of the unbuilt agnostic-simulator packages), vp lint and fmt clean on the 46 changed files. Fuzz: 200 of 200 two-player games equal to 5b6497aa5, no stale registry in 60 games with LORCANA_STATIC_REGISTRY_VERIFY=1, 3- and 4-seat Pod gates pass (40 games each). Reviews: independent verifier (sonnet) on the batch, 5 findings, 5 acted on; the changes made after it had only self-review and the automated commit security review. (2026-12-23)
