---
id: 180
title: Lorcana: "whenever you play a damaged or exerted character" observers miss a character that enters with lethal damage and is banished before triggers are processed
type: bug
version: 0.4.0
status: planned
created: 2026-12-20
---

# 🐛 Plan 180: Lorcana: "whenever you play a damaged or exerted character" observers miss a character that enters with lethal damage and is banished before triggers are processed
> Type: bug · Target: v0.4.0

## 🔍 Symptom & Reproduction
- **Observed:** Found in the BUG-136 lane (unreproduced with real cards): observers check the entering card's damage and exerted state at trigger processing (triggered-abilities/index.ts ~896-915), after the lethal entrant is already banished. Affects normal play too, not only Shift. Fix needs the state recorded at the play event (CR 6.7.9). Reproduce with a real observer card first.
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
