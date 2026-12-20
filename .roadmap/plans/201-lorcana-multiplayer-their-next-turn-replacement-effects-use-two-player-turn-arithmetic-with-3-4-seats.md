---
id: 201
title: Lorcana multiplayer: "their next turn" replacement effects use two-player turn arithmetic with 3-4 seats
type: bug
version: 0.5.0
status: planned
created: 2026-12-20
foundIn: 147
---

# 🐛 Plan 201: Lorcana multiplayer: "their next turn" replacement effects use two-player turn arithmetic with 3-4 seats
> Type: bug · Target: v0.5.0

## 🔍 Symptom & Reproduction
- **Observed:** v0.5.0 review: runtime-moves/effects/replacement-effects.ts:746 registerReplacementEffect calls resolveEffectWindow without playerIds/turnPlayerId/controllerId, so a their-next-turn replacement falls back to turn+1/turn+2 instead of the seat distance used by the other six window callers (plan 147/196).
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
