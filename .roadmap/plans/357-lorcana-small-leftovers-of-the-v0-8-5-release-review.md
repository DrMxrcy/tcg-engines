---
id: 357
title: Lorcana: small leftovers of the v0.8.5 release review
type: chore
version: 0.8.6
status: planned
created: 2026-12-24
---

# Plan 357: Lorcana: small leftovers of the v0.8.5 release review
> Type: chore · Target: v0.8.6

## 🎯 Target Scope & Boundaries
- **Core objective:** close or drop each small point: (1) a deck owner named "__proto__" gets no cards instead of an error (fromDeckToCardInstances.ts:41); (2) in a game saved by v0.8.4, a new "loses keyword" can be ignored until the turn ends, because an expired one is still stored (temporary-effects.ts:326); (3) release note 1.1.b, a replaced first effect of "if you do", has no test; (4) the bot does not count a drying character that may quest this turn (strategy/common.ts).
- **Out of scope:** new features.

## 🏗️ Architectural Blueprint
- **Files to create:** none
- **Files to modify:** the files named above
- **Schema/interface changes:** none
- **Downstream impact:** to be decided per point

## ✅ Acceptance
- **Passes when:** each of the four points has a test and a fix, or a note why it is dropped
- **Passes when:** the engine, card and simulator suites are green
- **Fails if:** a point is closed without a test or a reason

## 🚶 Step-by-Step Checklist
- [ ] Step 1: Decide and fix each point, tests first
- [ ] Step 2: Run the suites on fivem
