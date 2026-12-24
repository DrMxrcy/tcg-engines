---
id: 263
title: Lorcana: the player filters for saves and replays keep every hand and deck
type: bug
version: 0.8.4
status: done
created: 2026-12-24
---

# 🐛 Plan 263: Lorcana: the player filters for saves and replays keep every hand and deck
> Type: bug · Target: v0.8.4

## 🔍 Symptom & Reproduction
- **Observed:** Found by the plan 249 review, .roadmap/notes/review-2026-12-22/v0.8.3-uncovered-parts.md. B8, read only, no caller found. persistence.ts:325 and replay.ts:298 ignore the player and return initialState and steps unfiltered.
- **Expected:** A replay exported for a player holds only what that player could see (CR 7.1.4, 7.2.2, 7.5.4).
- **Repro steps:** Build a replay with cards in both hands and decks, then call PersistenceManager.exportReplay or ReplayExporter.filterForRole for player_one.

## 🩺 Root Cause
- **Culprit:** persistence.ts, filterReplayForPlayer, and replay.ts, filterForRole
- **Why:** Both ignored the player and copied the full first state, the raw patches and every private log. filterForRole also kept the random seed and draw count.

## ✅ Acceptance
- **Passes when:** the exported replay names no card that player could not see and holds no seed; the judge export stays complete
  > accepted: 2026-12-24 f93769cf4, 66c1f4685: a player replay has a filtered first state, no patches, no final state and only that player's own private log parts
- **Passes when:** the new test in replay.test.ts fails on the old code and passes on the fix
  > accepted: 2026-12-24 replay.test.ts fails on the old code, 2/0 on the fix
- **Fails if:** the judge export loses data

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: core/runtime/replay.test.ts, first failing (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: ink/app f93769cf4, 66c1f4685 (2026-12-24)
- [x] Step 3: Verify suite is green
  > evidence: bld84 (fivem) at 35bdfceb1: types clean, lorcana-engine 1913/0, lorcana-cards 12146/0, lorcana-server-adapter 54/0, fmt and lint clean (2026-12-24)
