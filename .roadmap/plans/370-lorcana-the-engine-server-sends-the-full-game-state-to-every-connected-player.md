---
id: 370
title: Lorcana: the engine server sends the full game state to every connected player
type: bug
version: 0.8.8
status: done
created: 2026-12-24
---

# 🐛 Plan 370: Lorcana: the engine server sends the full game state to every connected player
> Type: bug · Target: v0.8.8

## 🔍 Symptom & Reproduction
- **Observed:** Found by the v0.8.7 review, read in the code. core/engine/server-engine.ts broadcastStateUpdate and sendFullSync send state: fullState to each transport, and the client filters it. Fine while client and server share a process (InMemoryTransport), but a changed client on a real connection could read every hand, deck and inkwell. The app does not use acceptConnection.
- **Expected:** Each connection receives the state its player or a spectator may see. A command or animation of another player does not name cards the viewer could see neither before nor after the move.
- **Repro steps:** Open a connection for player two and read the SYNC_FULL message: it holds player one's hand, deck and ink by card id, and card identities are public.

## 🩺 Root Cause
- **Culprit:** core/engine/server-engine.ts, broadcastStateUpdate and sendFullSync.
- **Why:** The state was sent whole and only filtered by the client. Now the server sends the filtered view and masks commands and animations (maskForViewer). The test engines opt out with trustedConnections, because tests look at hidden cards through their clients.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-24 connection-view.test.ts: first sync and mulligan name no hidden card to the other player or a spectator
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 two tests fail on 6361704c6, 8 pass on the fix; masking without the state before the move and without the sender's own words each fail a test
- **Fails if:** a player no longer sees their own cards, a played card is hidden from others, or a host gets the full state without asking for it

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: two tests fail on 6361704c6, 8 pass on the fix; masking without the state before the move and without the sender's own words each fail a test (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: connection-view.test.ts: first sync and mulligan name no hidden card to the other player or a spectator (2026-12-24)
- [x] Step 3: Verify suite is green
  > evidence: fivem, 23c33339d: engine 2098 pass, cards 12308, server-adapter 60, interaction 61, types 78, 0 fail; types 0 errors on every commit; simulator 1623 (one process per file) and 180 bot games (all with a winner, 0 issues, 0 refused moves) on b036eb26b, only a test was added after it; independent review by a verifier (sonnet) in two passes, plus self-review (2026-12-24)

## ⚖️ Rulings

- **Ruling (2026-12-24, agent):** Filtered is the default and full state must be asked for with trustedConnections. Clients on their own view refuse a few legal moves, which was hidden by the full state; filed as plan 373.
