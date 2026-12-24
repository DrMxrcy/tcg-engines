---
id: 257
title: Lorcana: Merlin's Wand gives no discount to one name of a revealed two-name card
type: bug
version: 0.8.3
status: planned
created: 2026-12-24
foundIn: 224
---

# 🐛 Plan 257: Lorcana: Merlin's Wand gives no discount to one name of a revealed two-name card
> Type: bug · Target: v0.8.3

## 🔍 Symptom & Reproduction
- **Observed:** cost-reduction-effect.ts:76 stores the raw name line. Reproduced: reveal two "Flotsam & Jetsam", then "Flotsam" gets no discount although CR 5.2.6.1 makes the names shared.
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
