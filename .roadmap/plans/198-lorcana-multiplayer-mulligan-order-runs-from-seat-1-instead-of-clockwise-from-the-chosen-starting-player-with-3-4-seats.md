---
id: 198
title: Lorcana multiplayer: mulligan order runs from seat 1 instead of clockwise from the chosen starting player with 3-4 seats
type: bug
version: 0.5.0
status: planned
created: 2026-12-20
---

# 🐛 Plan 198: Lorcana multiplayer: mulligan order runs from seat 1 instead of clockwise from the chosen starting player with 3-4 seats
> Type: bug · Target: v0.5.0

## 🔍 Symptom & Reproduction
- **Observed:** Found in the FEAT-151 lane: choose-who-goes-first.ts sets pendingMulligan to the chosen player, then the others in seat order, not in turn order from the starting player (CR 2.2.2). Example: 4 seats, player three starts: order should be 3, 4, 1, 2. 2-player unaffected.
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
