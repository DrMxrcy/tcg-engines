---
id: 358
title: Lorcana: matching deck text with unknown card names is slow
type: bug
version: 0.8.7
status: done
created: 2026-12-24
---

# 🐛 Plan 358: Lorcana: matching deck text with unknown card names is slow
> Type: bug · Target: v0.8.7

## 🔍 Symptom & Reproduction
- **Observed:** Plan 325, review finding 23, measured on fivem at ink/app 3682057ca: lorcana-cards/src/utils/deck-list-resolver.ts needs 39 ms for one unknown name, 1.8 s for 60 and 30.5 s for 1,000 (3,376 cards), because each unknown name is compared with every card.
- **Expected:** The cost of a deck list does not grow by a scan of all cards for each unknown name.
- **Repro steps:** Resolve a deck list with 1,000 unknown names: 30.5 s.

## 🩺 Root Cause
- **Culprit:** lorcana-cards/src/utils/deck-list-resolver.ts, resolveLorcanaDeckListTextFromPool.
- **Why:** Each name was compared with every name of all 3,376 cards, and each card name was normalised again each time. Now the pool is read once into an index by name.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-24 deck-list-resolver.test.ts: 50 unknown names read the pool as often as 1
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 read-count test fails on 564125575 (13 pass, 1 fail); 14 pass on the fix
- **Fails if:** a name finds other cards, or the same cards in another order

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: read-count test fails on 564125575 (13 pass, 1 fail); 14 pass on the fix (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: deck-list-resolver.test.ts: 50 unknown names read the pool as often as 1 (2026-12-24)
- [x] Step 3: Verify suite is green
  > evidence: fivem, e24512b44: engine 2084 pass, cards 12308, server-adapter 60, interaction 61, types 78, simulator 1623 (one process per file), 0 fail; types 0 errors on every commit; fuzz 180 games all with a winner, 0 issues, 0 refused moves; independent review by a verifier (sonnet), plus self-review (2026-12-24)
