---
id: 339
title: Lorcana: the bot never accepts Antonio Madrigal's deck search, and the one-step answer fails when only one card matches
type: bug
version: 0.8.5
status: done
created: 2026-12-24
foundIn: 334
---

# 🐛 Plan 339: Lorcana: the bot never accepts Antonio Madrigal's deck search, and the one-step answer fails when only one card matches
> Type: bug · Target: v0.8.5

## 🔍 Symptom & Reproduction
- **Observed:** Found by the last v0.8.4 release check, older than v0.8.4. Antonio Madrigal - Friend to All: enumerateAutomatedActions offers only the decline, because the song that triggered him is used as the target of the accept (INVALID_ACTION_TARGET). Alma, Christopher Robin, Yzma, Antonio and Minnie: resolveBag with resolveOptional true and the only matching card as the target is refused, while a plain yes works (resolve-bag.ts near 796-815). A single find is also taken without asking, although CR 7.1.4 allows finding nothing. An action of the shape optional(conditional(search)), which no card has, opens its prompt twice when nothing is chosen, refuses a pick at the first prompt, and the bot takes nothing there.
- **Expected:** the bot can accept the search, the yes and the pick can be sent together, and a single match is offered rather than taken.
- **Repro steps:** sing a song with Antonio Madrigal - Friend to All in play and one character of cost 3 or less in the deck, then list the automated actions or answer the trigger with that card.

## 🩺 Root Cause
- **Culprit:** `enumerateResolveBagCandidates` in `automation/planner.ts` and `buildSearchDeckSelectionContext` in `selection-context.ts`.
- **Why:** the planner stopped at the first attempt that gave any answer, and the "no" counted as one although the song left over from the trigger made every "yes" illegal. The selection context gave no prompt for a single match, so the pick had nothing to be checked against, and a search inside a condition was not recognised as a search.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-24 bun test of the item's test files on fivem: 22 fail on the v0.8.4 code (24716f4c5), 68 pass and 0 fail at ink/app e78bcd69e
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 bun test of the item's test files on fivem: 22 fail on the v0.8.4 code (24716f4c5), 68 pass and 0 fail at ink/app e78bcd69e
- **Fails if:** a bot stalls on a deck search, or a search with no match asks for a card

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: bun test of the item's test files on fivem: 22 fail on the v0.8.4 code (24716f4c5), 68 pass and 0 fail at ink/app e78bcd69e (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: bun test of the item's test files on fivem: 22 fail on the v0.8.4 code (24716f4c5), 68 pass and 0 fail at ink/app e78bcd69e (2026-12-24)
- [x] Step 3: Verify suite is green
  > evidence: fivem at ink/app e78bcd69e: engine 2027 pass, cards 12287, server adapter 58, interaction 61, types 78, simulator 1620, 0 fail; check-types clean. Self-reviewed for spec and quality; the high-risk plans also had one independent review by a different model. (2026-12-24)

## ⚖️ Rulings

- **Ruling (2026-12-24, agent):** A player who searches a deck is always asked, also when one card matches, because they may fail to find it (CR 7.1.4).
