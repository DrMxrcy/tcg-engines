---
id: 221
title: Lorcana: moves use stale static bonuses after a lore or this-turn change (Isabela Madrigal - Golden Child quests for 4 instead of 1)
type: bug
version: 0.8.2
status: done
created: 2026-12-23
bugsFound: 256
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
  > accepted: 2026-12-23 045-isabela-madrigal-golden-child-quest-order.test.ts: she quests for 1
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-23 at 5b6497aa5 the Isabela test and both move-registry-cache tests fail; at 38fe7ab74 they pass
- **Fails if:** bot simulation speed drops clearly (measure before and after), or a registry from another match or an undone state is served.

## 🛠️ Checklist
- [x] Step 1: Add the saved repro test and see it fail
  > evidence: Saved repro tests added; both files fail at 5b6497aa5 (1 card test, 2 engine tests) (2026-12-23)
- [x] Step 2: Add draftInputFingerprint to the key, or route through the fork registry cache.
  > evidence: 38fe7ab74: the move registry uses the committed-state cache, or G identity plus draftInputFingerprint inside a move (2026-12-23)
- [x] Step 3: Run the engine, card and adapter suites, types and lint on fivem; no new failures
  > evidence: fivem at 96f4c1640: engine 1879 pass / 1 fail, cards 12041 pass / 7 fail, server adapter 52 pass / 0 fail; the failure names equal those of 5b6497aa5 (admission test, 7x generate-legacy-card-map). tsc clean for engine, cards and types (the adapter reports only missing modules of the unbuilt agnostic-simulator packages), vp lint and fmt clean on the 46 changed files. Fuzz: 200 of 200 two-player games equal to 5b6497aa5, no stale registry in 60 games with LORCANA_STATIC_REGISTRY_VERIFY=1, 3- and 4-seat Pod gates pass (40 games each). Reviews: independent verifier (sonnet) on the batch, 5 findings, 5 acted on; the changes made after it had only self-review and the automated commit security review. (2026-12-23)

## ⚖️ Rulings

- **Ruling (2026-12-23, agent):** 2026-12-23: "Fails if" guard checked: Registry of another match, an undone state or an earlier point of the move: the key is the identity of G and the private zones plus a fingerprint, tested, and no stale entry in the verify fuzz. Speed: CPU per 6 games, 6 runs each, base mean 34.7 s, new 35.9 s on a loaded box (single runs vary by 40%); the first version was about 10% slower, fixed by reading only the play zones for the fingerprint.
