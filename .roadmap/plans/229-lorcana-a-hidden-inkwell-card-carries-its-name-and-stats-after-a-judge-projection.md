---
id: 229
title: Lorcana: a hidden inkwell card carries its name and stats after a judge projection
type: bug
version: 0.8.3
status: done
created: 2026-12-23
---

# 🐛 Plan 229: Lorcana: a hidden inkwell card carries its name and stats after a judge projection
> Type: bug · Target: v0.8.3

## 🔍 Symptom & Reproduction
- **Severity:** MEDIUM. Found by the 2026-12-22 adversarial review (.roadmap/notes/review-2026-12-22/).
- **Observed:** The opponent's face-down card shows its full name. Reproduced 2026-12-22.
- **Expected:** A hidden card carries only its ID, owner, zone and exerted state.
- **Repro steps:** Project the judge board, then a player board, at the same state.
- **Repro test:** hidden-inkwell-derived-cache-leak.test.ts in .roadmap/notes/review-2026-12-22/; goes in lorcana-engine/src/runtime-game/

## 🩺 Root Cause
- **Culprit:** lorcana-engine/src/runtime-game/project-board.ts:273-299
- **Why:** buildHiddenCard shares the "__system__" cache entry. In the reverse order the judge board loses the card data. The app rebuilds hidden cards, so it does not leak there.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-24 48d89f8de: a hidden card holds only id, owner, zone, index, hidden and exerted; the test compares the whole object
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 hidden-inkwell-derived-cache-leak.test.ts: 2 fail on fc559e28b (name and stats on the hidden card; judge board without its data), 2 pass on 48d89f8de
- **Fails if:** the judge board loses card data.

## 🛠️ Checklist
- [x] Step 1: Add the saved repro test and see it fail
  > evidence: Saved repro added; fails on the old code with "Secret Ink Card" (2026-12-24)
- [x] Step 2: Do not use the shared derived cache for hidden cards.
  > evidence: 48d89f8de: hidden cards no longer use the derived-card cache at all. The second test proves the judge board keeps its data in the reverse order. Self-review: spec and quality pass (2026-12-24)
- [x] Step 3: Run the engine, card and adapter suites, types and lint on fivem; no new failures
  > evidence: fivem on ink/app eaa5c6bb1: engine 1884 pass 0 fail, cards 12050 pass 0 fail, adapter 52 pass 0 fail, types 0 errors, format clean, lint clean except one older warning in lorcana-server.ts (2026-12-24)
