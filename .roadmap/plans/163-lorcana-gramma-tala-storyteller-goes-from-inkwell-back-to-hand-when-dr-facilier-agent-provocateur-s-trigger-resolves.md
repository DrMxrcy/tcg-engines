---
id: 163
title: Lorcana: Gramma Tala - Storyteller goes from inkwell back to hand when Dr. Facilier - Agent Provocateur's trigger resolves after hers (set1-146 ruling)
type: bug
version: 0.4.0
status: planned
created: 2026-12-19
---

# 🐛 Plan 163: Lorcana: Gramma Tala - Storyteller goes from inkwell back to hand when Dr. Facilier - Agent Provocateur's trigger resolves after hers (set1-146 ruling)
> Type: bug · Target: v0.4.0

## 🔍 Symptom & Reproduction
- **Observed:** Ruling: once Gramma Tala is put into the inkwell, a later "return that card to hand" finds nothing. Engine still moves her inkwell->hand. Skipped test: lorcana-cards 001/characters/146-gramma-tala-storyteller.test.ts:75 (found in CHORE-121)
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
