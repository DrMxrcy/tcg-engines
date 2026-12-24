---
id: 356
title: Lorcana: close the test gaps the v0.8.5 release review found
type: chore
version: 0.8.5
status: done
created: 2026-12-24
---

# Plan 356: Lorcana: close the test gaps the v0.8.5 release review found
> Type: chore · Target: v0.8.5

## 🎯 Target Scope & Boundaries
- **Core objective:** replace test notes that claim cover they do not have, and add the missing cases, from the review of plans 297, 319 and 328.
- **Out of scope:** behaviour changes; the uncovered replacement case (357).

## 🏗️ Architectural Blueprint
- **Files to create:** none
- **Files to modify:** empty-candidate-targets.test.ts, undo-autodrain-draw-barrier.test.ts, archazias-island-set-007.test.ts
- **Schema/interface changes:** none
- **Downstream impact:** none, tests only

## ✅ Acceptance
- **Passes when:** a reveal followed by a trigger cannot be undone, a prompt that is not optional refuses an illegal target, and Fa Zhou - War Hero counts challenges against different cards, each with a test
  > accepted: 2026-12-24 bun test on fivem at ink/app 3682057ca: the new cases pass. They also pass on v0.8.4, so they add cover and do not prove a fix; the empty-list check for prompts that are not optional (plan 297) still has no test that fails without it
- **Passes when:** the engine and simulator suites are green
  > accepted: 2026-12-24 fivem at ink/app 3682057ca: engine 2035 pass, cards 12290, server adapter 59, interaction 61, types 78, simulator 1621, 0 fail
- **Fails if:** a test note names cover that does not exist

## 🚶 Step-by-Step Checklist
- [x] Step 1: Add the missing tests and correct the notes
  > evidence: 3 cases added, 1.1.b now says it is not covered yet (2026-12-24)
- [x] Step 2: Run the engine and simulator suites on fivem
  > evidence: fivem at ink/app 3682057ca: engine 2035 pass, cards 12290, server adapter 59, interaction 61, types 78, simulator 1621, 0 fail (2026-12-24)
