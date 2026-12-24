---
id: 195
title: Lorcana: manual debug moves (manualSetLore, manualSetInkDrops, manualShuffleDeck and the other manual* moves) are valid in main game for any player, with no server-only flag or actor check
type: bug
version: 0.5.0
status: done
created: 2026-12-20
---

# 🐛 Plan 195: Lorcana: manual debug moves (manualSetLore, manualSetInkDrops, manualShuffleDeck and the other manual* moves) are valid in main game for any player, with no server-only flag or actor check
> Type: bug · Target: v0.5.0

## 🔍 Symptom & Reproduction
- **Observed:** Found in the BUG-193 security lane: flow/runtime-flow-config.ts ~89-97 lists manual* moves in mainGame.validMoves ("For testing purposes, to be removed"); not serverOnly, ignorePriority true, no actor check. Any connected player could set their lore to 20 or move cards unless the consuming server allow-lists moves. Check the app's socket layer (read-only) first; fix must keep devtools/test harness use working (e.g. serverOnly or judge-only).
- **Expected:** No connected player can run manual* debug moves; server-side engine.dispatch and asServer().manualX keep working.
- **Repro steps:** Client (ClientEngine/LorcanaClient or a raw UPDATE_ACTION over a connection) sends manualSetLore {amount:20} or manualMoveCard.

## 🩺 Root Cause
- **Culprit:** manual* moves were in mainGame.validMoves with ignorePriority and no transport check
- **Why:** nothing distinguished client-sent commands from server-side calls for debug moves

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-20 client and connection paths refused for all 9 moves; dispatch and asServer().manualX work
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-20 before 19 fail, after 21 pass; Kristoff 17 pass
- **Fails if:** app server-side dispatch of manual moves or the test harness stops working

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: manual-moves.server-only.test.ts before: 2 pass 19 fail; ink/app 9cd891424 (2026-12-20)
- [x] Step 2: Apply the fix
  > evidence: clientForbidden on the 9 manual moves; ServerEngine refuses them from client messages (FORBIDDEN), ClientEngine refuses before send (SERVER_ONLY); first serverOnly/judge attempt reverted as app-breaking; security-executor; verifier (sonnet) PARTIAL: in-process APIs stay trusted (ruling recorded), enumeration unchanged (2026-12-20)
- [x] Step 3: Verify suite is green
  > evidence: fivem at ink/app 99588c7ab (batch: 194,195,145,147 part 1): engine 1734 pass / 1 fail (baseline); cards 11743 pass / 7 fail (generate-legacy-card-map, baseline); check-types types/engine/cards 0 errors (2026-12-20)

## ⚖️ Rulings

- **Ruling (2026-12-20, engine):** 2026-12-20: trust boundary. The engine refuses manual* moves on its own network transports (ServerEngine client messages: FORBIDDEN; ClientEngine/LorcanaClient: SERVER_ONLY). In-process server APIs (engine.dispatch, executeMoveForPlayer, MultiplayerEngine.executeMove, the server adapter dispatch) stay trusted: the app calls engine.dispatch for scenarios and forced boards, and upstream Manual Mode uses the adapter path; a host that forwards raw client move ids into them must allow-list moves (illumineer.ink does: ACTION_TO_MOVE + move-gate). Player move enumeration still lists manual* (the app reads it via enumerateMovesForPlayer); left unchanged.
- **Ruling (2026-12-24, agent):** 2026-12-24 adversarial review, finding 1, asked for serverOnly again. Not changed: serverOnly was tried here and broke the app, in-process dispatch stays trusted, and the app allow-lists client moves.
