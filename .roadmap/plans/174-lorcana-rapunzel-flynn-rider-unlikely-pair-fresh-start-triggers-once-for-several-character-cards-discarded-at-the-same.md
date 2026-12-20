---
id: 174
title: Lorcana: Rapunzel & Flynn Rider - Unlikely Pair (FRESH START) triggers once for several character cards discarded at the same time
type: bug
version: 0.4.0
status: planned
created: 2026-12-20
---

# 🐛 Plan 174: Lorcana: Rapunzel & Flynn Rider - Unlikely Pair (FRESH START) triggers once for several character cards discarded at the same time
> Type: bug · Target: v0.4.0

## 🔍 Symptom & Reproduction
- **Observed:** Found in BUG-170 lane: trigger uses on: "CONTROLLER", which shouldDeduplicateDiscardBatch (triggered-abilities/index.ts:1801) merges into one trigger per batch; same fix shape as Sheriff of Nottingham (on: { controller: "you" }). Cards 013-100 and 013-239. Engine default treats every player-scoped discard trigger as "1 or more" (only Prince John 002-089 wants that).
- **Expected:**
- **Repro steps:**

## 🩺 Root Cause
- **Culprit:**
- **Why:**

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-20 one trigger per discarded character card; a discarded action does not trigger
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-20 before 1 fail, after 4 pass; 427 set-013 character tests pass
- **Fails if:** <previously green test or adjacent behavior breaks>

## 🛠️ Checklist
- [ ] Step 1: Write a reproduction test
- [ ] Step 2: Apply the fix
- [ ] Step 3: Verify suite is green
