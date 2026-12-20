---
id: 200
title: Lorcana multiplayer: after a player leaves, single-opponent and chosen-player targets can still pick the removed player
type: bug
version: 0.5.0
status: planned
created: 2026-12-20
foundIn: 144
---

# 🐛 Plan 200: Lorcana multiplayer: after a player leaves, single-opponent and chosen-player targets can still pick the removed player
> Type: bug · Target: v0.5.0

## 🔍 Symptom & Reproduction
- **Observed:** v0.5.0 review: target-resolver.ts resolvePlayerTargets "opponent" takes opponents[0] and "chosen" offers every seat from state.playerIds without excluding G.removedPlayers; same in resolveOwnerPlayerIds, lorcana-engine-base getOrTargetPlayerIds, and direct playerIds reads in draw/gain-lore/lose-lore/mill/gain-ink-drop/count/discard effects and the chosen-player prompt. Seats p1,p2,p3 with p2 conceded: a target "OPPONENT" effect from p1 hits removed p2 and p3 is untouched; a choose-a-player prompt offers p2.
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
