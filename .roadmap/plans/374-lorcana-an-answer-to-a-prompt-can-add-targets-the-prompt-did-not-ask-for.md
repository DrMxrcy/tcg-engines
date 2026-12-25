---
id: 374
title: Lorcana: an answer to a prompt can add targets the prompt did not ask for
type: bug
version: 0.8.9
status: planned
created: 2026-12-24
---

# 🐛 Plan 374: Lorcana: an answer to a prompt can add targets the prompt did not ask for
> Type: bug · Target: v0.8.9

## 🔍 Symptom & Reproduction
- **Observed:** Found by the review of plan 372, tried by the reviewer. resolveEffect accepts card targets next to the choice of This Is Business (set 14) and next to the scry of Let's Get Dangerous (set 11): a card of the opponent's deck counts as chosen (be-chosen event), while an id of unseen ink is ignored. So a player who sends one guess and undoes can tell which cards are ink. Older than v0.8.8. Not checked: whether it can fire a "when chosen" ability. The app is not affected as long as it builds answers from the choices the server listed.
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
