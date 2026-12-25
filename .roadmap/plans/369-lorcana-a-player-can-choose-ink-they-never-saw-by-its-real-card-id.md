---
id: 369
title: Lorcana: a player can choose ink they never saw by its real card id
type: bug
version: 0.8.7
status: done
created: 2026-12-24
---

# 🐛 Plan 369: Lorcana: a player can choose ink they never saw by its real card id
> Type: bug · Target: v0.8.7

## 🔍 Symptom & Reproduction
- **Observed:** Found by the v0.8.6 release review, read in the code. The prompt gives such ink as a slot (plan 352), but an answer that names the card by its instance id is accepted when the guess is right and refused when it is wrong. So a changed client that knows or guesses the ids can pick a known card. Bots and tests answer with real ids today, so the refusal belongs where a player message comes in.
- **Expected:** An answer that names unseen ink by its card id gets the same reply as any other wrong guess at a hidden card.
- **Repro steps:** Inkwell with one card put there facedown from the deck. Send resolveBag or resolveEffect for a prompt that offers it as a client message, with the real id as target.

## 🩺 Root Cause
- **Culprit:** core/engine/server-engine.ts, handleClientMessage: the message went to the move checks unread.
- **Why:** The checks compare real ids, since bots and the server use them. Only the entry of a player's message can tell the two apart. Now readClientInput masks the ids of unseen ink there (not refused: a refusal would also tell for a field the move does not read), and a failed move that names a hidden card has one text.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-24 unseen-ink-answer.test.ts, 2 new tests: right and wrong id get the same reply, a slot is taken, an id in an unread field gives no answer
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 first test fails on 564125575 (5 pass, 1 fail), second on the first version of the fix; 7 pass on e24512b44
- **Fails if:** a trusted call of a bot or the server with real ids is refused, or a reply tells which hidden id is ink

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: first test fails on 564125575 (5 pass, 1 fail), second on the first version of the fix; 7 pass on e24512b44 (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: unseen-ink-answer.test.ts, 2 new tests: right and wrong id get the same reply, a slot is taken, an id in an unread field gives no answer (2026-12-24)
- [x] Step 3: Verify suite is green
  > evidence: fivem, e24512b44: engine 2084 pass, cards 12308, server-adapter 60, interaction 61, types 78, simulator 1623 (one process per file), 0 fail; types 0 errors on every commit; fuzz 180 games all with a winner, 0 issues, 0 refused moves; independent review by a verifier (sonnet), plus self-review (2026-12-24)

## ⚖️ Rulings

- **Ruling (2026-12-24, agent):** Masked where a player's message enters ServerEngine. Accepted: the server's own MOVE_EXECUTED event and the log of a named card keep the masked text, so a host that forwards those to the sender must filter them. The app does not use this entry; it builds answers from the choices the server listed.
- **Ruling (2026-12-24, agent):** Release review: this covers messages through ServerEngine only. LorcanaServerEngine.dispatch still takes real ids of unseen ink; filed on its own for v0.8.8. The app is not affected: a player sends the index of a choice the server listed.
- **Ruling (2026-12-25, owner):** The owner approves the rulings above (2026-12-25). They are choices of the engine, not card rules, so there is no official answer to compare them with.
