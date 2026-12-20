---
id: 182
title: Lorcana: self play triggers with an exerted or damaged condition read live state after a lethal entrant is banished (Merida - Wisp Conjurer FOCUSED ENERGY)
type: bug
version: 0.4.0
status: planned
created: 2026-12-20
---

# 🐛 Plan 182: Lorcana: self play triggers with an exerted or damaged condition read live state after a lethal entrant is banished (Merida - Wisp Conjurer FOCUSED ENERGY)
> Type: bug · Target: v0.4.0

## 🔍 Symptom & Reproduction
- **Observed:** Found by the BUG-180 verifier (unreproduced): is-exerted/exerted conditions read live meta (triggered-abilities/index.ts ~1475-1488, rules/condition-evaluator.ts ~1517-1525); BUG-180 only covered observer subject filters via subjectStateAtPlay. Settle the rules first: an "if" condition on a trigger (CR 6.2.4) may be checked again at resolution, when the card is no longer in play; decide from the CR and rulings before changing behaviour.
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
