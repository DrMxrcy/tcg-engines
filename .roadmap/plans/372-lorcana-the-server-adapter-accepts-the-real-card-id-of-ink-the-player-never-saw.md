---
id: 372
title: Lorcana: the server adapter accepts the real card id of ink the player never saw
type: bug
version: 0.8.8
status: done
created: 2026-12-24
---

# 🐛 Plan 372: Lorcana: the server adapter accepts the real card id of ink the player never saw
> Type: bug · Target: v0.8.8

## 🔍 Symptom & Reproduction
- **Observed:** Found by the v0.8.7 release review, read in the code. LorcanaServerEngine.dispatch (lorcana-server-adapter/src/lorcana-server-engine.ts) goes to executeMoveForPlayer without readClientInput, so a host that passes a player's own arguments on tells by accept or refuse whether a guessed id is ink. The app builds the arguments from the choices the server listed, so it is not affected.
- **Expected:** A move a host passes on for a player is read like one from a connection.
- **Repro steps:** With a prompt that offers ink the player never saw, send its real card id through LorcanaServerEngine.dispatch: it is accepted when the guess is right.

## 🩺 Root Cause
- **Culprit:** lorcana-server-adapter/src/lorcana-server-engine.ts, dispatch.
- **Why:** It used the entry for trusted calls. Now it says that a player sent the move (sentByPlayer), and ServerEngine masks unseen ink, refuses server-only moves and gives one text for a failed move that names a hidden card. Calls without the option are as before.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-24 unseen-ink-answer.test.ts: right and wrong id get the same reply through dispatch with sentByPlayer, a slot is taken, manualSetLore is refused; the adapter test checks that the option is set
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 the reply test and the server-only test fail on the code before, pass on the fix
- **Fails if:** a trusted call with real ids is refused, or an answer, record or message tells which guess is ink

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: the reply test and the server-only test fail on the code before, pass on the fix (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: unseen-ink-answer.test.ts: right and wrong id get the same reply through dispatch with sentByPlayer, a slot is taken, manualSetLore is refused; the adapter test checks that the option is set (2026-12-24)
- [x] Step 3: Verify suite is green
  > evidence: fivem, 23c33339d: engine 2098 pass, cards 12308, server-adapter 60, interaction 61, types 78, 0 fail; types 0 errors on every commit; simulator 1623 (one process per file) and 180 bot games (all with a winner, 0 issues, 0 refused moves) on b036eb26b, only a test was added after it; independent review by a verifier (sonnet) in two passes, plus self-review (2026-12-24)

## ⚖️ Rulings

- **Ruling (2026-12-24, agent):** The adapter's dispatch is documented as a player's move, so it is not trusted; LorcanaServer.dispatch stays trusted, since the app calls it with ids the server listed. This also refuses manual moves through the adapter. Accepted: the engine's own MOVE_EXECUTED event keeps the masked text; the adapter does not expose it.
- **Ruling (2026-12-25, owner):** The owner approves the rulings above (2026-12-25). They are choices of the engine, not card rules, so there is no official answer to compare them with.
