---
id: 229
title: Lorcana: a hidden inkwell card carries its name and stats after a judge projection
type: bug
version: 0.8.3
status: planned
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
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** the judge board loses card data.

## 🛠️ Checklist
- [ ] Step 1: Add the saved repro test and see it fail
- [ ] Step 2: Do not use the shared derived cache for hidden cards.
- [ ] Step 3: Run the engine, card and adapter suites, types and lint on fivem; no new failures
