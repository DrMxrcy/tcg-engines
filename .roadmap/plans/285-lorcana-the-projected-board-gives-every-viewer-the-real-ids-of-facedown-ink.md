---
id: 285
title: Lorcana: the projected board gives every viewer the real ids of facedown ink
type: bug
version: 0.8.4
status: done
created: 2026-12-24
bugsFound: 330
---

# 🐛 Plan 285: Lorcana: the projected board gives every viewer the real ids of facedown ink
> Type: bug · Target: v0.8.4

## 🔍 Symptom & Reproduction
- **Observed:** Found by the 2026-12-24 bug hunt (hidden information), reproduced on fivem at ink/app 890e74980; paths under lorcana-engine/src. project-board.ts:737 passes rawCardId, and cardsMaps names the card (CR 7.5.4). Plan 229 accepted an id, plan 260 treats it as identifying. The app re-keys these slots. The same holds for facedown cards in limbo.
- **Expected:** Facedown ink and facedown cards under a card appear on the board as opaque slots, with exerted state but no real id, for opponents and spectators. The owner's own ink keeps its id, without a name.
- **Repro steps:** Read board.players[opponent].inkwell or a boosted character's cardsUnder on any player's projected board: real instance ids, which cardsMaps names.

## 🩺 Root Cause
- **Culprit:** project-board.ts passed rawCardId to buildHiddenCard and used it as the slot's id.
- **Why:** Plan 229 removed the names but kept the ids for stable keys.

## ✅ Acceptance
- **Passes when:** opponents and spectators get hidden:inkwell:<owner>:<index> and hidden:limbo:<owner>:<index>
  > accepted: 2026-12-24 784810520: opponents and spectators get hidden:inkwell and hidden:limbo slots, with exerted kept
- **Passes when:** facedown-ink-visibility.test.ts fails on the old code and passes on the fix
  > accepted: 2026-12-24 facedown-ink-visibility.test.ts fails on the old code, passes on the fix
- **Fails if:** which ink is exerted is no longer public, or the owner cannot answer a prompt about their own ink

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: facedown-ink-visibility.test.ts, first failing (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: ink/app 784810520 (2026-12-24)
- [x] Step 3: Verify suite is green
  > evidence: bld84 (fivem) at 35bdfceb1: types clean, lorcana-engine 1913/0, lorcana-cards 12146/0, lorcana-server-adapter 54/0, fmt and lint clean (2026-12-24)

## ⚖️ Rulings

- **Ruling (2026-12-24, agent):** The owner's own ink keeps its real id on the board (no name, hidden: true). Prompts, the planner bot and the after-game "See my inkwell" view of the app address own ink by id, and the app already re-keys these slots during play. Opponents and spectators get opaque slots. Flagged by the automated commit review; kept on purpose.
