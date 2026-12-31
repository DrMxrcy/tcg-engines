---
id: 386
title: Lorcana: the bot takes seconds to list its moves on a very crowded board
type: bug
version: 0.8.11
status: done
created: 2026-12-25
---

# 🐛 Plan 386: Lorcana: the bot takes seconds to list its moves on a very crowded board
> Type: bug · Target: v0.8.11

## 🔍 Symptom & Reproduction
- **Observed:** Release review of v0.8.10, loaded test box: Painting the Roses Red took 6 to 9 s with 30 characters a side, and a board with Sherwood Forest - Outlaw Hideaway and 14 a side 5 to 10 s. About the same on d908535f0. Transport Pod or Tuk Tuk with everybody at the only location takes 0.3 s with 20 characters and 2.5 s with 45 (new in v0.8.10, before that there was no answer).
- **Expected:** Listing the bot's moves takes well under a second on the same boards, and the moves are the same as before.
- **Repro steps:** `bun test src/automation/crowded-board.test.ts` in `lorcana-engine`: it builds the crowded boards of the release review and limits how often the static effects are built while the moves are listed.

## 🩺 Root Cause
- **Culprit:** the static effect registry and the projected cards were built again for every candidate move while the bot listed its moves.
- **Why:** the caches were keyed on state that changes identity between candidates although nothing in the game changed. Each state is now read once. The cache also compares the committed marks of the game state, the private zones, the status and the priority, so a change to any of them builds it again.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-31 Timed on the test box: Painting the Roses Red with 30 a side 8.4 s to 0.37 s; Sherwood Forest 7 s to 0.06 s; Transport Pod/Tuk Tuk with a full location 3.9 s to 0.65 s and 2.0 s to 0.27 s
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-31 crowded-board.test.ts: new code all pass, v0.8.10 code 4 fail
- **Fails if:** the bot lists other moves than before, or a cached static effect outlives a change of the board.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: bun test src/automation/crowded-board.test.ts: fails on v0.8.10 (4), passes on the fix (2026-12-31)
- [x] Step 2: Apply the fix
  > evidence: commits 130c037fc and 7474a613b; independent review by the verifier (sonnet) found a stale cache when only the private zones change, fixed in 7474a613b with a test. Known limit: the two-seat adapter copies the state and gets no speed-up (2026-12-31)
- [x] Step 3: Verify suite is green
  > evidence: box: engine 2131 pass 0 fail, cards 12436 pass 0 fail, server-adapter 60/0, interaction 61/0, types 78/0; check-types, format and lint clean; 140 games move for move identical to v0.8.10; 147 games in registry-verify mode without a difference (900 s limit) (2026-12-31)
