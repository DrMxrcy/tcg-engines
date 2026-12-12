---
id: 84
title: Lorcana: Focused Search lets any character card be revealed, not only one named Kevin (scry name filter ignored)
type: bug
version: 0.1.2
status: planned
created: 2026-12-11
---

# 🐛 Plan 84: Lorcana: Focused Search lets any character card be revealed, not only one named Kevin (scry name filter ignored)
> Type: bug · Target: v0.1.2

## 🔍 Symptom & Reproduction
- **Observed:** Card filter {type:"name",equals:"Kevin"}; scry-effect.ts evaluateSingleFilter handles only has-name and its default returns true. Printed: "You may reveal a character card named Kevin or an item card and put it into your hand." Probe: chore-37-probes/slice-4/p1.test.ts (FOCUSEDSEARCH|action#1: a character NOT named Kevin must be refused): received success, card in hand. Census other cards whose scry/search filter uses type "name".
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
