---
id: 340
title: Lorcana: the test client reports success when a move fails while it executes
type: bug
version: 0.8.5
status: done
created: 2026-12-24
foundIn: 331
bugsFound: 351
---

# 🐛 Plan 340: Lorcana: the test client reports success when a move fails while it executes
> Type: bug · Target: v0.8.5

## 🔍 Symptom & Reproduction
- **Observed:** Found by the v0.8.4 release review. A move that passes validation and then fails on execution returns success: true from the multiplayer test client, so a test can pass on a move that did nothing.
- **Expected:** a move the server refuses is reported as failed to the caller.
- **Repro steps:** let the server refuse a move that passed the check on the client, and read the result of the client move.

## 🩺 Root Cause
- **Culprit:** `executeMove` in `core/engine/client-engine.ts`.
- **Why:** it returned success as soon as the command was sent, and never read the refusal that the in-memory transport had already delivered.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-24 bun test of the item's test files on fivem: 1 fail on the v0.8.4 code (24716f4c5), 2 pass and 0 fail at ink/app e78bcd69e
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 bun test of the item's test files on fivem: 1 fail on the v0.8.4 code (24716f4c5), 2 pass and 0 fail at ink/app e78bcd69e
- **Fails if:** a client on a real network connection reports a failure for a move that succeeds

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: bun test of the item's test files on fivem: 1 fail on the v0.8.4 code (24716f4c5), 2 pass and 0 fail at ink/app e78bcd69e (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: bun test of the item's test files on fivem: 1 fail on the v0.8.4 code (24716f4c5), 2 pass and 0 fail at ink/app e78bcd69e (2026-12-24)
- [x] Step 3: Verify suite is green
  > evidence: fivem at ink/app e78bcd69e: engine 2027 pass, cards 12287, server adapter 58, interaction 61, types 78, simulator 1620, 0 fail; check-types clean. Self-reviewed for spec and quality; the high-risk plans also had one independent review by a different model. (2026-12-24)
