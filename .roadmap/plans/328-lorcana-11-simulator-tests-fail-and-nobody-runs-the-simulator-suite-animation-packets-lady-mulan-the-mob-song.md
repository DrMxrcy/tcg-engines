---
id: 328
title: Lorcana: 11 simulator tests fail and nobody runs the simulator suite (animation packets, Lady, Mulan, The Mob Song)
type: bug
version: 0.8.5
status: planned
created: 2026-12-24
---

# 🐛 Plan 328: Lorcana: 11 simulator tests fail and nobody runs the simulator suite (animation packets, Lady, Mulan, The Mob Song)
> Type: bug · Target: v0.8.5

## 🔍 Symptom & Reproduction
- **Observed:** Run per file on fivem, the simulator suite gives 1614 pass, 13 fail, 9 skip (`ink/app` 7470e0dac). Two failures are missing package links on the box. The other 11 were already there in v0.8.3: 8 in `testing/animation-packets/` (draw, pass turn, action, board wipe, shift, song: the packet has no `boardMove`), and `ui-state/` Lady - Miss Park Avenue, Mulan - Elite Archer and The Mob Song (`activeSlotIndex` or the prompt text is null). It is not known yet whether the engine or the tests are wrong. In one process the files disturb each other and about 600 fail.
- **Expected:** The suite passes, and it runs with the card and engine suites before a release.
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
