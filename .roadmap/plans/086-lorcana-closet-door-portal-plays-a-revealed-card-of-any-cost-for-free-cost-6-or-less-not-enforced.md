---
id: 86
title: Lorcana: Closet Door Portal plays a revealed card of any cost for free (cost 6 or less not enforced)
type: bug
version: 0.1.2
status: planned
created: 2026-12-11
---

# 🐛 Plan 86: Lorcana: Closet Door Portal plays a revealed card of any cost for free (cost 6 or less not enforced)
> Type: bug · Target: v0.1.2

## 🔍 Symptom & Reproduction
- **Observed:** playFilters (cost <= 6) are copied into the selection context in selection-context.ts but never checked when the scry resolves. Printed: "reveal a character, item, or location card with cost 6 or less and play it for free." Probe: chore-37-probes/slice-4/p3.test.ts (a cost-7 card can't be played this way): received success, card played. Census other scry play-for-free filters.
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
- [ ] Step 3: Verify suite is green
