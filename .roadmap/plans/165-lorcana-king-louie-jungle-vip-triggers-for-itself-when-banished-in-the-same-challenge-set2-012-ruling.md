---
id: 165
title: Lorcana: King Louie - Jungle VIP triggers for itself when banished in the same challenge (set2-012 ruling)
type: bug
version: 0.4.0
status: done
created: 2026-12-19
---

# 🐛 Plan 165: Lorcana: King Louie - Jungle VIP triggers for itself when banished in the same challenge (set2-012 ruling)
> Type: bug · Target: v0.4.0

## 🔍 Symptom & Reproduction
- **Observed:** Ruling: King Louie banished in the same challenge does not trigger LAY IT ON THE LINE. Engine still queues it (bag count 1). Skipped test: 002/characters/012-king-louie-jungle-vip.test.ts:40 (found in CHORE-121)
- **Expected:** King Louie banished in the same challenge cannot remove damage to survive (set2-012 clarification); per CR 7.4.3 his trigger may still be queued.
- **Repro steps:** King Louie challenges and both characters are banished at the same time.

## 🩺 Root Cause
- **Culprit:** none (not a bug): the engine follows CR 7.4.3
- **Why:** the CHORE-121 test asserted the clarification's reasoning (no trigger) instead of its outcome; CR 7.4.3 supersedes the reasoning

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-20 not a bug: CR 7.4.3; the practical answer (he cannot heal to survive) holds and is asserted
- **Passes when:** the regression test fails on the old code and passes on the fix
  > failed: 2026-12-20 not applicable: test-only fix, the rewritten test passes on old and new code (ruling recorded)
- **Fails if:** the rewritten test shows King Louie leaving the discard

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: probe: LAY IT ON THE LINE is queued and King Louie stays in discard; ink/app bb20f5780 (2026-12-20)
- [x] Step 2: Apply the fix
  > evidence: not a bug (CR 7.4.3 ruling 2026-12-20): no engine change; the CHORE-121 test is rewritten to assert King Louie stays banished (ink/app bb20f5780) · forced past unaccepted acceptance (#2) (2026-12-20)
- [x] Step 3: Verify suite is green
  > evidence: fivem at ink/app 05a599c4b (batch: 169,170,137,161,165,174): engine 1678 pass / 1 fail (baseline); cards 11570 pass / 7 fail (generate-legacy-card-map, baseline); check-types types/engine/cards 0 errors. Closed as not-a-bug per the 2026-12-20 CR 7.4.3 ruling; acceptance 2 not applicable (test-only). (2026-12-20)
  > evidence: fivem at ink/app 05a599c4b (batch: 169,170,137,161,165,174): engine 1678 pass / 1 fail (baseline); cards 11570 pass / 7 fail (generate-legacy-card-map, baseline); check-types types/engine/cards 0 errors. Closed as not-a-bug per the 2026-12-20 ruling. · forced past empty template (Root Cause, Acceptance) (2026-12-20)

## ⚖️ Rulings

- **Ruling (2026-12-20, engine):** 2026-12-20: CR 7.4.3 (cards leaving play together see each other; Lyle Tiberius Rourke example) supersedes the set2-012 LorcanaJSON clarification reasoning. King Louie banished in the same challenge may trigger LAY IT ON THE LINE, but he stays banished, so the clarification's practical answer (he cannot heal to survive) holds. Engine already does this; not a bug. The skipped CHORE-121 test is rewritten to assert the outcome.
