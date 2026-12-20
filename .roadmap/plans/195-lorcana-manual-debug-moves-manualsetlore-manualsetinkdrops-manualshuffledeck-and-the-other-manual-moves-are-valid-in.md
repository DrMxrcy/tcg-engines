---
id: 195
title: Lorcana: manual debug moves (manualSetLore, manualSetInkDrops, manualShuffleDeck and the other manual* moves) are valid in main game for any player, with no server-only flag or actor check
type: bug
version: 0.5.0
status: planned
created: 2026-12-20
---

# 🐛 Plan 195: Lorcana: manual debug moves (manualSetLore, manualSetInkDrops, manualShuffleDeck and the other manual* moves) are valid in main game for any player, with no server-only flag or actor check
> Type: bug · Target: v0.5.0

## 🔍 Symptom & Reproduction
- **Observed:** Found in the BUG-193 security lane: flow/runtime-flow-config.ts ~89-97 lists manual* moves in mainGame.validMoves ("For testing purposes, to be removed"); not serverOnly, ignorePriority true, no actor check. Any connected player could set their lore to 20 or move cards unless the consuming server allow-lists moves. Check the app's socket layer (read-only) first; fix must keep devtools/test harness use working (e.g. serverOnly or judge-only).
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
