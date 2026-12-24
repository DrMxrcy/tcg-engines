---
id: 330
title: Lorcana: the owner's board keeps the id of ink they never saw, and lasting effects keep the id of a card that went back to a hidden hand
type: bug
version: 0.8.5
status: planned
created: 2026-12-24
foundIn: 285
---

# 🐛 Plan 330: Lorcana: the owner's board keeps the id of ink they never saw, and lasting effects keep the id of a card that went back to a hidden hand
> Type: bug · Target: v1.0.0

## 🔍 Symptom & Reproduction
- **Observed:** Found by the v0.8.4 release review. A card put facedown from the deck into the inkwell keeps its id for its owner (project-board.ts inkwell keepsId; plan 285 ruled that the owner keeps their own ink ids, blind ink was not considered). board.activeEffects is redacted for nobody; the second case is not traced to a card yet. The second release review traced it: Kuzco - Temporary Whale with Training Staff (hand) and Chernabog - Unnatural Force (deck). The same source id also shows in the filtered view, at `cardMeta.*.temporaryRestrictionPayloads.*.sourceId`, `cardMeta.*.temporaryKeywordPayloads.*.sourceId` and `bagEffects[].sourceId`.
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
