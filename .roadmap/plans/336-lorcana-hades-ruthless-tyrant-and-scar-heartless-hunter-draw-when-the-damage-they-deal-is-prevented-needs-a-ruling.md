---
id: 336
title: Lorcana: Hades - Ruthless Tyrant and Scar - Heartless Hunter draw when the damage they deal is prevented (needs a ruling)
type: bug
version: 0.8.5
status: planned
created: 2026-12-24
foundIn: 279
---

# 🐛 Plan 336: Lorcana: Hades - Ruthless Tyrant and Scar - Heartless Hunter draw when the damage they deal is prevented (needs a ruling)
> Type: bug · Target: v0.8.5

## 🔍 Symptom & Reproduction
- **Observed:** Found by the v0.8.4 release review. The damage is prevented outright and the cards are still drawn. CR 6.1.5.1 says [A] must be completely performed; the Teeth and Ambitions ruling points the other way. Settle the ruling first.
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
