---
id: 351
title: Lorcana: the client reports success when the server refuses an undo
type: bug
version: 0.8.5
status: done
created: 2026-12-24
foundIn: 340
---

# 🐛 Plan 351: Lorcana: the client reports success when the server refuses an undo
> Type: bug · Target: v0.8.5

## 🔍 Symptom & Reproduction
- **Observed:** Found by the v0.8.5 release review. undo() returns true without reading the refusal, unlike moves since plan 340.
- **Expected:** undo() reports failure when the server refuses at once.
- **Repro steps:** Play a card, clear the undo history on the server and call undo() on the client.

## 🩺 Root Cause
- **Culprit:** core/engine/client-engine.ts, undo.
- **Why:** plan 340 read the refusal for moves only. A server that answers later still reports through the error callback.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-24 bun test on fivem at ink/app 3682057ca: the multiplayer test engine tests pass
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 lorcana-multiplayer-test-engine.test.ts: 1 fail at e78bcd69e, 0 fail at 3682057ca
- **Fails if:** an undo the server accepts is reported as failed

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: lorcana-multiplayer-test-engine.test.ts: 1 fail at e78bcd69e (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: the multiplayer test engine tests pass at 3682057ca (2026-12-24)
- [x] Step 3: Verify suite is green
  > evidence: fivem at ink/app 3682057ca: engine 2035 pass, cards 12290, server adapter 59, interaction 61, types 78, simulator 1621, 0 fail. Reviewed by an independent verifier (different model), no regression found. (2026-12-24)
