---
id: 370
title: Lorcana: the engine server sends the full game state to every connected player
type: bug
version: 0.8.9
status: done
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
- **Why:** The state was sent whole and only filtered by the client. Since plan 373 the engine's client works on its own view, so filterConnections is now on unless a host turns it off, and only the test engine does.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-25 connection-view.test.ts and own-view-client.test.ts: with default settings the message of player two holds none of player one's hand, deck or unseen ink; independent reviewer: no hidden id in any message of 114 games with 2 to 4 players
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-25 connection-view.test.ts opens connections without the option: on the old default they get the full state and the tests fail
- **Fails if:** a player no longer sees their own cards, a played card is hidden from others, or a host gets the full state without asking for it

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: Suites at 1ed9b9ee7: engine 2120/0, cards 12352/0, adapter 60/0, interaction 61/0, types 78/0, simulator 1623/0, type checks clean. 180 bot games with 2, 3 and 4 players all end with a winner, no failed move. Independent review by a verifier (sonnet) at 15b88278d and 051e0b651; the last fix (1ed9b9ee7) had self-review and the reviewer's own probes only. (2026-12-25)
- [x] Step 2: Apply the fix
  > evidence: Suites at 1ed9b9ee7: engine 2120/0, cards 12352/0, adapter 60/0, interaction 61/0, types 78/0, simulator 1623/0, type checks clean. 180 bot games with 2, 3 and 4 players all end with a winner, no failed move. Independent review by a verifier (sonnet) at 15b88278d and 051e0b651; the last fix (1ed9b9ee7) had self-review and the reviewer's own probes only. (2026-12-25)
- [x] Step 3: Verify suite is green
  > evidence: Suites at 1ed9b9ee7: engine 2120/0, cards 12352/0, adapter 60/0, interaction 61/0, types 78/0, simulator 1623/0, type checks clean. 180 bot games with 2, 3 and 4 players all end with a winner, no failed move. Independent review by a verifier (sonnet) at 15b88278d and 051e0b651; the last fix (1ed9b9ee7) had self-review and the reviewer's own probes only. (2026-12-25)

## ⚖️ Rulings

- **Ruling (2026-12-24, agent):** Filtered is the default and full state must be asked for with trustedConnections. Clients on their own view refuse a few legal moves, which was hidden by the full state; filed as plan 373.
- **Ruling (2026-12-25, agent):** Replaces the earlier ruling. The filter is opt-in (filterConnections) until plan 373 is done, and this plan moves to v0.8.9. The release review showed that filtering by default breaks LorcanaClient, which is this plan's own Fails if. No host outside the tests opens such a connection.
- **Ruling (2026-12-25, agent):** Replaces the earlier rulings. Filtering is on by default since plan 373 is done. A host that wants the full state on every connection sets filterConnections to false; the engine's test harness does, because many tests read hidden cards through a client.
- **Ruling (2026-12-25, owner):** The owner approves the rulings above (2026-12-25). They are choices of the engine, not card rules, so there is no official answer to compare them with.
