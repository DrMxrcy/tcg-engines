---
id: 193
title: Lorcana: concede trusts the playerId argument, so a player can concede on another player's behalf (wins a 2-player game; removes a player in 3-4 seats)
type: bug
version: 0.5.0
status: done
created: 2026-12-20
---

# 🐛 Plan 193: Lorcana: concede trusts the playerId argument, so a player can concede on another player's behalf (wins a 2-player game; removes a player in 3-4 seats)
> Type: bug · Target: v0.5.0

## 🔍 Symptom & Reproduction
- **Observed:** Found by the automated security review of FEAT-144 (pre-existing since upstream): concede.ts validate checks only that args.playerId is a seat, never that it equals the acting player (ctx.playerId). Old code made the other player win, so a forged concede for the opponent wins the game; with FEAT-144 it removes that player. Fix: reject when ctx.playerId !== args.playerId unless the actor is the server/judge; check forfeitGame loserId for the same issue.
- **Expected:** A player can concede only for themselves; server clock forfeits keep working (CR 2.3.3.4).
- **Repro steps:** Client sends concede with args.playerId set to the opponent.

## 🩺 Root Cause
- **Culprit:** concede.ts validate only checked that args.playerId was a seat
- **Why:** the acting player (ctx.playerId) was never compared with the argument

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-20 forged concedes rejected in 2 and 3 players; own concede and server forfeit work
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-20 before 2 fail, after 21 pass
- **Fails if:** own concede, server clock forfeit or bot fallback concede stop working

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: forged-concede tests before: Expected false Received true (6 pass 2 fail); ink/app eea415c0f (2026-12-20)
- [x] Step 2: Apply the fix
  > evidence: ctx.playerId !== args.playerId -> NOT_OWN_CONCEDE (same pattern as alterHand); forfeitGame already serverOnly; security-executor; parent self-review; manual* debug moves gap filed as BUG-195 (2026-12-20)
- [x] Step 3: Verify suite is green
  > evidence: fivem at ink/app eea415c0f (batch: 144,193): engine 1710 pass / 1 fail (baseline); cards 11630 pass / 7 fail (generate-legacy-card-map, baseline); check-types types/engine/cards 0 errors (2026-12-20)
