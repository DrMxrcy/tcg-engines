---
id: 221
title: Lorcana: moves use stale static bonuses after a lore or this-turn change (Isabela Madrigal - Golden Child quests for 4 instead of 1)
type: bug
version: 0.8.2
status: planned
created: 2026-12-23
---

# 🐛 Plan 221: Lorcana: moves use stale static bonuses after a lore or this-turn change (Isabela Madrigal - Golden Child quests for 4 instead of 1)
> Type: bug · Target: v0.8.2

## 🔍 Symptom & Reproduction
- **Severity:** HIGH. Found by the 2026-12-22 adversarial review (.roadmap/notes/review-2026-12-22/).
- **Observed:** After another character quests, Isabela shows 1 lore but quests for 4. Reproduced 2026-12-22.
- **Expected:** Moves use the same values as the projected board: she quests for 1.
- **Repro steps:** Quest with another character, then with Isabela in the same turn.
- **Repro test:** zz-r4-isabela-stale-move-registry.test.ts, zz-r4-move-registry-stale.test.ts in .roadmap/notes/review-2026-12-22/; goes in lorcana-cards/src/cards/004/characters/ and lorcana-engine/src/rules/

## 🩺 Root Cause
- **Culprit:** lorcana-engine/src/runtime-moves/rules/move-registry-cache.ts:67-82
- **Why:** The cache key is staticEffectsVersion plus match ID. Lore and turnMetadata change without a version bump. Plan 090 recorded this cache as deliberately unchanged; this proves a wrong result. The app also loads the live state into a scratch engine with the same match ID, so it can share the entry.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** bot simulation speed drops clearly (measure before and after), or a registry from another match or an undone state is served.

## 🛠️ Checklist
- [ ] Step 1: Add the saved repro test and see it fail
- [ ] Step 2: Add draftInputFingerprint to the key, or route through the fork registry cache.
- [ ] Step 3: Run the engine, card and adapter suites, types and lint on fivem; no new failures
