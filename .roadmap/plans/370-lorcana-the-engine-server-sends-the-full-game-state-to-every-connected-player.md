---
id: 370
title: Lorcana: the engine server sends the full game state to every connected player
type: bug
version: 0.8.9
status: planned
created: 2026-12-24
---

# 🐛 Plan 370: Lorcana: the engine server sends the full game state to every connected player
> Type: bug · Target: v0.8.9

## 🔍 Symptom & Reproduction
- **Observed:** Found by the v0.8.7 review, read in the code. core/engine/server-engine.ts broadcastStateUpdate and sendFullSync send state: fullState to each transport, and the client filters it. Fine while client and server share a process (InMemoryTransport), but a changed client on a real connection could read every hand, deck and inkwell. The app does not use acceptConnection.
- **Expected:** Each connection receives the state its player or a spectator may see. A command or animation of another player does not name cards the viewer could see neither before nor after the move.
- **Repro steps:** Open a connection for player two and read the SYNC_FULL message: it holds player one's hand, deck and ink by card id, and card identities are public.

## 🩺 Root Cause
- **Culprit:** core/engine/server-engine.ts, broadcastStateUpdate and sendFullSync.
- **Why:** The state is sent whole and only filtered by the client. Since ink/app f7416ed2f a host can turn on `filterConnections`: the server then sends the filtered view and masks commands and animations (maskForViewer). It is off by default, because LorcanaClient can't work on its own view yet: it loses the names of its own ink, shows an empty opponent's hand, refuses some legal moves, and a legal quest with Ichabod Crane - Bookish Schoolmaster throws CARD_INSTANCE_NOT_REGISTERED in the client and in the server's broadcast. Plan 373 fixes the client; then this plan turns the filter on by default.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > failed: 2026-12-25 Release review 0.8.8: only with filterConnections, which is off by default, so an ordinary host still sends the full state
- **Passes when:** the regression test fails on the old code and passes on the fix
  > failed: 2026-12-25 Reopened by the release review of 0.8.8, to be shown again with the filter on by default
- **Fails if:** a player no longer sees their own cards, a played card is hidden from others, or a host gets the full state without asking for it

## 🛠️ Checklist
- [ ] Step 1: Write a reproduction test
- [ ] Step 2: Apply the fix
- [ ] Step 3: Verify suite is green

## ⚖️ Rulings

- **Ruling (2026-12-24, agent):** Filtered is the default and full state must be asked for with trustedConnections. Clients on their own view refuse a few legal moves, which was hidden by the full state; filed as plan 373.
- **Ruling (2026-12-25, agent):** Replaces the earlier ruling. The filter is opt-in (filterConnections) until plan 373 is done, and this plan moves to v0.8.9. The release review showed that filtering by default breaks LorcanaClient, which is this plan's own Fails if. No host outside the tests opens such a connection.
