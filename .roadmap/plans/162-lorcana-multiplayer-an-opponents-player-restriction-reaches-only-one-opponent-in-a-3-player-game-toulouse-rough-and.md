---
id: 162
title: Lorcana multiplayer: an "opponents" player restriction reaches only one opponent in a 3-player game (Toulouse - Rough and Tumble)
type: bug
version: 0.5.0
status: planned
created: 2026-12-19
---

# 🐛 Plan 162: Lorcana multiplayer: an "opponents" player restriction reaches only one opponent in a 3-player game (Toulouse - Rough and Tumble)
> Type: bug · Target: v0.5.0

## 🔍 Symptom & Reproduction
- **Observed:** App handoff 3 item 6 probe on ink/app 655d331b8: test .roadmap/notes/app-handoff-3/findings/182-toulouse-rough-and-tumble-three-player.finding.test.ts. player_three plays an action on its turn; G.temporaryPlayerRestrictions.restrictionsByPlayer gets only player_two. Card text "opponents" means every other player (CR 1.3.5.2). 2-player expiry is correct (regression test 182-...-expiry.test.ts). Belongs with the pods opponent-quantifier work (#147).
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
