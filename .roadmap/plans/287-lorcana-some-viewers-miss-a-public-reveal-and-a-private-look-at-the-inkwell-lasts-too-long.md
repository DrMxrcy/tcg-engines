---
id: 287
title: Lorcana: some viewers miss a public reveal, and a private look at the inkwell lasts too long
type: bug
version: 0.8.4
status: planned
created: 2026-12-24
---

# 🐛 Plan 287: Lorcana: some viewers miss a public reveal, and a private look at the inkwell lasts too long
> Type: bug · Target: v0.8.4

## 🔍 Symptom & Reproduction
- **Observed:** Found by the 2026-12-24 bug hunt (hidden information), reproduced on fivem at ink/app 890e74980; paths under lorcana-engine/src. The filtered view never holds the faceup top cards of Merlin's Cottage or Roz (view-filter.ts:61). Spectators do not see the cards of Thomas O'Malley - Savvy Vagabond (reveal-tops-highest-cost-to-hand-effect.ts:37 names the players only). After Pongo - Dear Old Dad the owner still sees both ink cards until the turn ends (reveal-inkwell-effect.ts:56).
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
