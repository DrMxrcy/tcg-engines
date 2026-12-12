---
id: 76
title: Lorcana: resolving Desperate Plan's "discard any number" choice with no cards re-creates the choice forever (fuzz: 4 games at the action limit)
type: bug
version: 0.1.3
status: planned
created: 2026-12-09
---

# 🐛 Plan 76: Lorcana: resolving Desperate Plan's "discard any number" choice with no cards re-creates the choice forever (fuzz: 4 games at the action limit)
> Type: bug · Target: v0.1.3

## 🔍 Symptom & Reproduction
- **Observed:**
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
- [ ] Step 3: Verify suite is green## 🎯 Target Scope & Boundaries
- **Core objective:** Fuzz seeds 264, 329, 779 and 787 (and 3226, 3233 in the second fuzz) hit the 2,500-action limit: the chooser sends resolveEffect with empty params for Desperate Plan's discard-choice (amount DISCARDED_COUNT, "discard any number of cards, then draw that many"), the move succeeds and a new identical pending effect appears. Discarding zero is legal, so the effect must finish (draw 0). Check whether a human gets the same loop.
- **Out of scope:** the app; anything sent upstream without the owner's OK.
- **Found by:** the 2026-12-09 bot-game fuzz (1,200 games), evidence in `.roadmap/notes/audit-2026-12-09/README.md`.

## 🏗️ Architectural Blueprint
- **Files:** card Desperate Plan (set 3 action); `runtime-moves/resolution/action-effects/discard-effect.ts`, resolveEffect / pending-action handling; snapshot at hp ${B_}~/ink-engine-audit/.runs/diag6-*/snap-<seed>.json${B_}
- **Repro:** `.roadmap/notes/audit-2026-12-09/repro/../harness/zz-audit-diag.test.ts (FUZZ_SEEDS=264,329,779,787)`
- **Downstream impact:** the app's bot games; the fuzz gate in CHORE-38.

## ✅ Acceptance
- **Passes when:** resolving with zero cards chosen finishes the effect and draws 0
- **Passes when:** choosing N cards discards N and draws N
- **Passes when:** the four seeds finish without the action limit
- **Passes when:** a test fails before the fix and passes after, on `fix/lorcana-desperate-plan-discard-loop` cut from upstream main
- **Passes when:** full card and engine suites on hp show no new failure against the stack baseline

## 🚶 Step-by-Step Checklist
- [ ] Step 1: Load the saved snapshot and confirm the failure; build a minimal fixture -> target: test
- [ ] Step 2: Find the root cause -> target: ruling on this item
- [ ] Step 3: Fix on `fix/lorcana-desperate-plan-discard-loop` -> target: engine files
- [ ] Step 4: Full suites and check-types on hp; fuzz re-run on the listed seeds -> target: suite run
- [ ] Step 5: Cherry-pick (-x) onto the app stack and add to the next handoff note -> target: `.roadmap/notes/`

## ⚖️ Rulings

- **Ruling (2026-12-11, agent):** Fuzz on stack a95906d9b (2026-12-11): 9 action-limit games, seeds 2129 2310 2524 2553 2662 2808 2826 3046 3166 (baseline same seeds: 6). Not yet split between BUG-73 (location loop) and BUG-76 (Desperate Plan); diagnose with harness/diagnostics when this item starts.
