---
id: 370
title: Lorcana: the engine server sends the full game state to every connected player
type: bug
version: 0.8.8
status: planned
created: 2026-12-24
---

# 🐛 Plan 370: Lorcana: the engine server sends the full game state to every connected player
> Type: bug · Target: v0.8.8

## 🔍 Symptom & Reproduction
- **Observed:** Found by the v0.8.7 review, read in the code. core/engine/server-engine.ts broadcastStateUpdate and sendFullSync send state: fullState to each transport, and the client filters it. Fine while client and server share a process (InMemoryTransport), but a changed client on a real connection could read every hand, deck and inkwell. The app does not use acceptConnection.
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
