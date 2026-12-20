---
id: 202
title: Lorcana multiplayer: "during your turn" / "during an opponent's turn" trigger restrictions and end-of-turn delayed triggers track the wrong player after a removed seat is skipped
type: bug
version: 0.5.0
status: planned
created: 2026-12-20
foundIn: 144
---

# 🐛 Plan 202: Lorcana multiplayer: "during your turn" / "during an opponent's turn" trigger restrictions and end-of-turn delayed triggers track the wrong player after a removed seat is skipped
> Type: bug · Target: v0.5.0

## 🔍 Symptom & Reproduction
- **Observed:** External audit 2026-12-20, checked in code: triggered-abilities/index.ts:169-195 resolveTurnPlayerForTriggerRestrictions computes the turn player as playerIds[(otpIndex + totalCompletedTurns % playerIds.length) % n] from turnsCompletedByPlayer; once pass-turn skips a removed seat the arithmetic lands on the wrong seat for the rest of the match. Also feeds getDelayedDuePlayerId (end-of-turn delayed triggers). Unreproduced until a failing test.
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
