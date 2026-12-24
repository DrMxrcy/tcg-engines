---
id: 247
title: Lorcana: bot planning rebuilds deck profiles on the fast path and lists every combination before cutting
type: bug
version: 0.8.3
status: done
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
  > accepted: 2026-12-24 listing target choices builds no deck profile, and the per-turn action limit counts per player.
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 target-lookups.test.ts and the fast-rollout case fail on the old planner and pass on 61659fc1c.
- **Fails if:** bot choices change in the reference games.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test and see it fail; close the item if it cannot fail
  > evidence: Reproduction test seen failing on the old code: target-lookups.test.ts and the fast-rollout case fail on the old planner and pass on 61659fc1c. (2026-12-24)
- [x] Step 2: Share the metadata and cap the listing and the per-turn count.
  > evidence: Target scoring uses light card lookups. Seeded reference games (mulligan, ISMCTS, step-by-step) give the same results as before. (2026-12-24)
- [x] Step 3: Run the engine, card and adapter suites, types and lint on fivem; no new failures
  > evidence: Full run of ink/app 3ed6ab535 on fivem 2026-12-24: engine 1906 pass / 0 fail, cards 12060 / 0, server adapter 53 / 0, check-types 0 errors, vp fmt and lint clean. (2026-12-24)

## ⚖️ Rulings

- **Ruling (2026-12-24, agent):** The full list of target combinations is kept: it is needed to rank them, and the target pool cap (8 by default) already limits it to 255. Stopping early would change bot choices.
