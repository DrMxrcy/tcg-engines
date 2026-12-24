---
id: 329
title: Lorcana: your own view shows the id of your facedown Boost card, loses which offered card is under which character, and forgets that you already inked
type: bug
version: 0.8.4
status: done
created: 2026-12-24
foundIn: 260
bugsFound: 335
---

# 🐛 Plan 329: Lorcana: your own view shows the id of your facedown Boost card, loses which offered card is under which character, and forgets that you already inked
> Type: bug · Target: v1.0.0

## 🔍 Symptom & Reproduction
- **Observed:** Found by the v0.8.4 release review. Cheshire Cat - Inexplicable: the waiting trigger carries the facedown card id. Visiting Christmas Past: the offered ids match no card on the board. After a few moves turnMetadata.inkedThisTurn is empty in the own filtered view (from plan 284), so a client or the search bot that plays from it plans a second ink.
- **Expected:** No viewer gets the id of a facedown card unless a prompt offers it; then the board shows its place under the same id. The own view still counts the card you inked.
- **Repro steps:** The three tests added to `facedown-ink-visibility.test.ts`.

## 🩺 Root Cause
- **Culprit:** `runtime-game/project-board.ts`: the chooser's payload was not redacted, the board ignored offered ids, and `inkedThisTurn` was redacted like a normal list.
- **Why:** Plans 260, 284 and 285 changed the filtered view and the board separately. Only two of the lists that are counted kept a nameless entry.

## ✅ Acceptance
- **Passes when:** the three cases no longer reproduce for any viewer
  > accepted: 2026-12-24 Own Boost card id absent from every board, offered card shown under its character, inkedThisTurn has length 1 for every viewer
- **Passes when:** the three tests fail on the old code and pass on the fix
  > accepted: 2026-12-24 Old project-board.ts: 3 of 19 fail; fix: 19 pass
- **Fails if:** a player cannot answer a prompt from their own filtered view

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: Three tests fail on 7470e0dac (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: 4af072e49: chooser payload redacted, offered ids kept on the board, inked card counted without a name (2026-12-24)
- [x] Step 3: Verify suite is green
  > evidence: Found by an independent reviewer; the fix is self-reviewed. engine 1920 pass, 0 fail; cards 12235 pass, 0 fail; adapter 54 pass, 0 fail; types, lint and format clean; 322 bot games with 2, 3 and 4 players and Coconuts all end with a winner (fivem, 4af072e49) (2026-12-24)
