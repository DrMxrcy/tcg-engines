---
id: 286
title: Lorcana: a player who leaves a 3 or 4 player game shows their hand, deck and inkwell
type: bug
version: 0.8.4
status: planned
created: 2026-12-24
---

# 🐛 Plan 286: Lorcana: a player who leaves a 3 or 4 player game shows their hand, deck and inkwell
> Type: bug · Target: v0.8.4

## 🔍 Symptom & Reproduction
- **Observed:** Found by the 2026-12-24 bug hunt (hidden information), reproduced on fivem at ink/app 890e74980; paths under lorcana-engine/src. The cards move to limbo, a public faceup zone (runtime-zone-config.ts:102), so every view names them (CR 7.1.3, 9.2.3). Plan 260 hides only cards facedown under another card.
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
