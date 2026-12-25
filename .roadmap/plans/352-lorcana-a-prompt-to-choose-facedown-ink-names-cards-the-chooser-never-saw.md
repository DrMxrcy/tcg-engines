---
id: 352
title: Lorcana: a prompt to choose facedown ink names cards the chooser never saw
type: bug
version: 0.8.6
status: done
created: 2026-12-24
foundIn: 330
---

# 🐛 Plan 352: Lorcana: a prompt to choose facedown ink names cards the chooser never saw
> Type: bug · Target: v0.8.6

## 🔍 Symptom & Reproduction
- **Observed:** Found by the v0.8.5 release review, read in the code. The prompt lists the real card ids, so a client can name them. Example: Minnie Mouse - Urban Visionary, decline the look, then choose a card to return. Older than v0.8.5.
- **Expected:** The prompt names facedown ink by its slot, and the engine takes that slot as the answer (CR 7.5.4).
- **Repro steps:** Play Minnie Mouse - Urban Visionary, decline the look, then read the ids in the prompt to return a card.

## 🩺 Root Cause
- **Culprit:** runtime-game/project-board.ts (view of a prompt) and runtime-moves/move-input-ids.ts (answer).
- **Why:** The prompt was sent with the real card ids to the chooser, also for ink the chooser never saw.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-24 the board of the chooser does not hold the id, the slot is taken as the answer, and a slot the prompt does not offer is refused
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 the tests fail on the old code and pass on the fix
- **Fails if:** a slot can be used for a card the prompt does not offer, or a player who looked at the ink no longer sees which card is which.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: 155-minnie-mouse-urban-visionary.test.ts "names ink its owner never saw by its slot" fails on the old code (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: commits 4c86b94e1 and 347d9726b. The independent review found three gaps: a trigger in the bag, a client that predicts, and the search bot. All three are fixed with a test (unseen-ink-answer.test.ts) (2026-12-24)
- [x] Step 3: Verify suite is green
  > evidence: suites on fivem at ink/app 224855f6f: engine 2066 pass, cards 12302, server adapter 60, interaction 61, types 78, 0 fail; simulator 1623 pass, 0 fail; type checks clean on every commit (2026-12-24)

## ⚖️ Rulings

- **Ruling (2026-12-24, agent):** A chooser gets the slot of ink they never saw, and the ids of ink they did see or have looked at. A client can not show the result of such an answer before the server replies.
- **Ruling (2026-12-24, agent):** Release review: an answer with a slot could reveal the card in it, an opponent's too, through the text of the refusal. A slot now counts only for the prompt being answered, and every wrong answer that holds an offered slot gets the same refusal (commits 7127cd5e8, a771ef764 and 95b165dbc). Naming unseen ink by its real id is still accepted, as before this version, and is filed as #369.
