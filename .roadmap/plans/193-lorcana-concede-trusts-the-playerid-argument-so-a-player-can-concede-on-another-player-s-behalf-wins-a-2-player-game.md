---
id: 193
title: Lorcana: concede trusts the playerId argument, so a player can concede on another player's behalf (wins a 2-player game; removes a player in 3-4 seats)
type: bug
version: 0.5.0
status: planned
created: 2026-12-20
---

# 🐛 Plan 193: Lorcana: concede trusts the playerId argument, so a player can concede on another player's behalf (wins a 2-player game; removes a player in 3-4 seats)
> Type: bug · Target: v0.5.0

## 🔍 Symptom & Reproduction
- **Observed:** Found by the automated security review of FEAT-144 (pre-existing since upstream): concede.ts validate checks only that args.playerId is a seat, never that it equals the acting player (ctx.playerId). Old code made the other player win, so a forged concede for the opponent wins the game; with FEAT-144 it removes that player. Fix: reject when ctx.playerId !== args.playerId unless the actor is the server/judge; check forfeitGame loserId for the same issue.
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
