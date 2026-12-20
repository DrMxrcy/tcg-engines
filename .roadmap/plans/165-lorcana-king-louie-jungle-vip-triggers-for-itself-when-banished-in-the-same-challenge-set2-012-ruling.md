---
id: 165
title: Lorcana: King Louie - Jungle VIP triggers for itself when banished in the same challenge (set2-012 ruling)
type: bug
version: 0.4.0
status: planned
created: 2026-12-19
---

# 🐛 Plan 165: Lorcana: King Louie - Jungle VIP triggers for itself when banished in the same challenge (set2-012 ruling)
> Type: bug · Target: v0.4.0

## 🔍 Symptom & Reproduction
- **Observed:** Ruling: King Louie banished in the same challenge does not trigger LAY IT ON THE LINE. Engine still queues it (bag count 1). Skipped test: 002/characters/012-king-louie-jungle-vip.test.ts:40 (found in CHORE-121)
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
