---
id: 187
title: Lorcana: ISMCTS determinization leaves a stale cardIndex entry when the unseen pool is larger than its slots
type: bug
version: 0.7.0
status: planned
created: 2026-12-20
---

# 🐛 Plan 187: Lorcana: ISMCTS determinization leaves a stale cardIndex entry when the unseen pool is larger than its slots
> Type: bug · Target: v0.7.0

## 🔍 Symptom & Reproduction
- **Observed:** Found in the v0.4.0 review (unconfirmed): automation/ismcts-policy.ts ~268-292 leaves cardIndex[previousId] pointing at a slot zone that no longer holds the card. Also document that the pool is the opponent's full unseen decklist (owners map), which is more than hand order.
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
