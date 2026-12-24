---
id: 255
title: Lorcana: cards leaving the discard by other effects do not trigger "a card leaves your discard" (Magic Broom, The Black Cauldron with Kristoff - Icy Explorer)
type: bug
version: 0.8.3
status: planned
created: 2026-12-24
foundIn: 225
---

# 🐛 Plan 255: Lorcana: cards leaving the discard by other effects do not trigger "a card leaves your discard" (Magic Broom, The Black Cauldron with Kristoff - Icy Explorer)
> Type: bug · Target: v0.8.3

## 🔍 Symptom & Reproduction
- **Observed:** shuffle-into-deck-effect.ts:81 and put-under-effect.ts:259, :277 record the discard exit but emit no leave-discard event; both reproduced by the v0.8.2 release review. Same shape, traced only: put-in-hand-effect.ts:103, play-card-effect.ts:1209, :1345, :1403, state/match-rules.ts:291.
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
